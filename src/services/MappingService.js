import { RecipeService } from './RecipeService';
import { APP_CONFIG } from '../constants';

export class MappingService {
  /**
   * Adds a mapping between a recipe and POS item
   * @param {Object} currentMappings - Current mappings state
   * @param {string} recipeName - Name of the recipe
   * @param {string} posItem - POS item name
   * @returns {Object} Updated mappings state
   */
  static addMapping(currentMappings, recipeName, posItem) {
    const newMappings = { ...currentMappings };
    
    if (!newMappings[recipeName]) {
      newMappings[recipeName] = [];
    }
    
    if (!newMappings[recipeName].includes(posItem)) {
      newMappings[recipeName] = [...newMappings[recipeName], posItem];
    }
    
    return newMappings;
  }

  /**
   * Removes a mapping between a recipe and POS item
   * @param {Object} currentMappings - Current mappings state
   * @param {string} recipeName - Name of the recipe
   * @param {string} posItem - POS item name
   * @returns {Object} Updated mappings state
   */
  static removeMapping(currentMappings, recipeName, posItem) {
    const newMappings = { ...currentMappings };
    
    if (newMappings[recipeName]) {
      newMappings[recipeName] = newMappings[recipeName].filter(item => item !== posItem);
      
      if (newMappings[recipeName].length === 0) {
        delete newMappings[recipeName];
      }
    }
    
    return newMappings;
  }

  /**
   * Gets all mappings for a specific recipe
   * @param {Object} mappings - Mappings state
   * @param {string} recipeName - Name of the recipe
   * @returns {Array} Array of POS items mapped to the recipe
   */
  static getMappingsForRecipe(mappings, recipeName) {
    return mappings[recipeName] || [];
  }

  /**
   * Gets all recipes mapped to a specific POS item
   * @param {Object} mappings - Mappings state
   * @param {string} posItem - POS item name
   * @returns {Array} Array of recipe names mapped to the POS item
   */
  static getRecipesForPosItem(mappings, posItem) {
    const recipes = [];
    
    Object.entries(mappings).forEach(([recipeName, posItems]) => {
      if (posItems.includes(posItem)) {
        recipes.push(recipeName);
      }
    });
    
    return recipes;
  }

  /**
   * Validates a mapping
   * @param {string} recipeName - Name of the recipe
   * @param {string} posItem - POS item name
   * @param {Object} existingMappings - Current mappings
   * @returns {Object} Validation result
   */
  static validateMapping(recipeName, posItem, existingMappings) {
    const errors = [];
    
    if (!recipeName || !posItem) {
      errors.push('Recipe name and POS item are required');
    }
    
    if (existingMappings[recipeName]?.includes(posItem)) {
      errors.push('This mapping already exists');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Exports mappings to JSON format
   * @param {Object} mappings - Current mappings
   * @param {string} restaurant - Restaurant name
   * @param {Object} recipeGraph - Recipe graph
   * @param {Set} selectedIngredients - Selected ingredients
   * @returns {Object} Formatted export data
   */
  static exportMappings(mappings, restaurant, recipeGraph, selectedIngredients) {
    const posRecipeIngredients = {};
    
    // Process each mapping
    Object.entries(mappings).forEach(([recipeName, posItems]) => {
      console.log(`🔍 Processing recipe: ${recipeName} → ${posItems.join(', ')}`);
      
      // Expand the recipe to get ALL ingredients and sub-recipes
      const expandedIngredients = RecipeService.expandRecipe(
        recipeName, 
        APP_CONFIG.defaultQuantity, 
        recipeGraph, 
        selectedIngredients
      );
      
      const aggregatedIngredients = RecipeService.aggregateIngredients(expandedIngredients);
      
      // Separate into different categories
      const baseIngredients = {};
      const selectedSubRecipes = {};
      const autoIncludedSubRecipes = {};
      
      aggregatedIngredients.forEach(ing => {
        const quantityString = `${ing.quantity.toFixed(3)} ${ing.unit}`;
        
        if (ing.isSubRecipe) {
          if (selectedIngredients.has(ing.name)) {
            selectedSubRecipes[ing.name] = quantityString;
          } else {
            autoIncludedSubRecipes[ing.name] = quantityString;
          }
        } else if (selectedIngredients.has(ing.name)) {
          baseIngredients[ing.name] = quantityString;
        }
      });
      
      // Create the enhanced structure for each POS item
      posItems.forEach(posItem => {
        if (!posRecipeIngredients[posItem]) {
          posRecipeIngredients[posItem] = {};
        }
        
        posRecipeIngredients[posItem][recipeName] = {
          base_ingredients: baseIngredients,
          selected_sub_recipes: selectedSubRecipes,
          auto_included_sub_recipes: autoIncludedSubRecipes,
          total_components: Object.keys(baseIngredients).length + 
                           Object.keys(selectedSubRecipes).length + 
                           Object.keys(autoIncludedSubRecipes).length
        };
      });
    });
    
    return {
      created_at: new Date().toISOString(),
      restaurant: restaurant,
      total_mappings: Object.values(mappings).reduce((total, posItems) => total + posItems.length, 0),
      structure: "pos_name: {recipe_name: {base_ingredients: {}, selected_sub_recipes: {}, auto_included_sub_recipes: {}}}",
      data_structure_explanation: {
        textbox19: "Input quantity (what goes into recipe)",
        textbox20: "Input unit", 
        ingQty: "Output quantity (what comes out of recipe)",
        ingUofM: "Output unit",
        calculation_process: "Recipe fraction = target_quantity / output_quantity, Required input = recipe_fraction * input_quantity",
        base_ingredients: "Raw ingredients that cannot be broken down further (explicitly selected)",
        selected_sub_recipes: "Intermediate recipe components that were explicitly selected by user",
        auto_included_sub_recipes: "Intermediate recipe components automatically included in the path to selected ingredients"
      },
      mappings: posRecipeIngredients,
      processing_info: {
        total_recipes_processed: recipeGraph.recipes.size,
        sub_recipes_found: recipeGraph.subRecipes.size,
        base_ingredients_found: recipeGraph.baseIngredients.size,
        expansion_method: "Recursive sub-recipe expansion with automatic intermediate inclusion"
      }
    };
  }

  /**
   * Gets suggested POS items for a recipe based on search term
   * @param {string} searchTerm - Search term
   * @param {Array} posItems - Available POS items
   * @param {number} limit - Maximum number of suggestions
   * @returns {Array} Array of suggested POS items
   */
  static getSuggestedPosItems(searchTerm, posItems, limit = 5) {
    if (!posItems.length) return [];
    
    const suggestions = [];
    const keywords = searchTerm.toLowerCase().split(/\s+/).filter(k => k.length > 0);
    
    posItems.forEach(item => {
      const itemLower = item.toLowerCase();
      let score = 0;
      
      // Exact match gets highest score
      if (itemLower === searchTerm.toLowerCase()) {
        score = 100;
      }
      // Contains all keywords
      else if (keywords.every(keyword => itemLower.includes(keyword))) {
        score = 80;
      }
      // Contains most keywords
      else if (keywords.filter(keyword => itemLower.includes(keyword)).length >= keywords.length * 0.7) {
        score = 60;
      }
      // Contains some keywords
      else if (keywords.some(keyword => itemLower.includes(keyword))) {
        score = 40;
      }
      // Partial match
      else if (itemLower.includes(searchTerm.toLowerCase()) || searchTerm.toLowerCase().includes(itemLower)) {
        score = 20;
      }
      
      if (score > 0) {
        suggestions.push({ item, score });
      }
    });
    
    return suggestions
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(s => s.item);
  }
} 