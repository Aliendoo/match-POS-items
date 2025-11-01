import { CSV_COLUMNS, APP_CONFIG } from '../constants';

export class RecipeService {
  /**
   * Builds a recipe graph from CSV data
   * @param {Array} csvData - Parsed CSV data
   * @returns {Object} Recipe graph with recipes, subRecipes, and baseIngredients
   */
  static buildRecipeGraph(csvData) {
    if (!csvData) return { recipes: new Map(), subRecipes: new Set(), baseIngredients: new Set() };
    
    const recipes = new Map();
    const allRecipeNames = new Set();
    const allIngredientNames = new Set();
    
    // First pass: collect all recipe names and ingredient names
    csvData.forEach(row => {
      const recipeName = row[CSV_COLUMNS.RECIPE_NAME]?.trim();
      const ingName = row[CSV_COLUMNS.INGREDIENT_NAME]?.trim();
      
      if (recipeName && recipeName !== '' && recipeName !== '[BLANK]') {
        allRecipeNames.add(recipeName);
      }
      
      if (ingName && ingName !== '' && ingName !== '[BLANK]') {
        allIngredientNames.add(ingName);
      }
    });
    
    // Second pass: build recipe structure
    csvData.forEach(row => {
      const recipeName = row[CSV_COLUMNS.RECIPE_NAME]?.trim();
      const ingName = row[CSV_COLUMNS.INGREDIENT_NAME]?.trim();
      
      const batchSize = parseFloat(row[CSV_COLUMNS.BATCH_SIZE]) || 0;
      const batchUnit = row[CSV_COLUMNS.BATCH_UNIT]?.trim();
      const ingredientQty = parseFloat(row[CSV_COLUMNS.INGREDIENT_QTY]) || 0;
      const ingredientUnit = row[CSV_COLUMNS.INGREDIENT_UNIT]?.trim();
      
      if (recipeName && recipeName !== '' && recipeName !== '[BLANK]' && 
          ingName && ingName !== '' && ingName !== '[BLANK]') {
        
        if (!recipes.has(recipeName)) {
          recipes.set(recipeName, {
            name: recipeName,
            ingredients: [],
            totalCost: 0
          });
        }
        
        const recipe = recipes.get(recipeName);
        
        // Handle missing batch size
        let effectiveBatchSize = batchSize;
        if (effectiveBatchSize <= 0) {
          effectiveBatchSize = APP_CONFIG.defaultBatchSize;
          console.warn(`⚠️ Missing batch size for ${recipeName}, assuming ${APP_CONFIG.defaultBatchSize} unit`);
        }
        
        recipe.ingredients.push({
          name: ingName,
          ingredientQuantity: ingredientQty,
          ingredientUnit: ingredientUnit,
          recipeOutput: effectiveBatchSize,
          recipeOutputUnit: batchUnit || ingredientUnit,
          isSubRecipe: allRecipeNames.has(ingName),
          originalBatchSize: batchSize,
          originalIngredientQty: ingredientQty,
          dataComplete: batchSize > 0 && ingredientQty > 0
        });
      }
    });
    
    // Identify sub-recipes and base ingredients
    const subRecipes = new Set();
    const baseIngredients = new Set();
    
    allIngredientNames.forEach(ingName => {
      if (allRecipeNames.has(ingName)) {
        subRecipes.add(ingName);
      } else {
        baseIngredients.add(ingName);
      }
    });
    
    return { recipes, subRecipes, baseIngredients };
  }

  /**
   * Expands a recipe to get all base ingredients with quantities
   * @param {string} recipeName - Name of the recipe to expand
   * @param {number} targetQuantity - Target quantity to scale to
   * @param {Map} recipeGraph - Recipe graph
   * @param {Set} selectedIngredients - Set of selected ingredients
   * @param {Set} visited - Set of visited recipes (for cycle detection)
   * @returns {Array} Array of expanded ingredients
   */
  static expandRecipe(recipeName, targetQuantity = 1, recipeGraph, selectedIngredients, visited = new Set()) {
    if (!recipeGraph || !recipeGraph.recipes.has(recipeName)) {
      return [];
    }
    
    if (visited.has(recipeName)) {
      console.warn(`⚠️ Cycle detected in recipe: ${recipeName}`);
      return [];
    }
    
    visited.add(recipeName);
    const recipe = recipeGraph.recipes.get(recipeName);
    const expandedIngredients = [];
    
    recipe.ingredients.forEach(ing => {
      let quantityNeededForThisLevel;
      
      if (ing.recipeOutput > 0) {
        const recipeBatches = targetQuantity / ing.recipeOutput;
        quantityNeededForThisLevel = recipeBatches * ing.ingredientQuantity;
      } else {
        quantityNeededForThisLevel = ing.ingredientQuantity * targetQuantity;
      }
      
      if (ing.isSubRecipe) {
        // Include the sub-recipe itself in the path
        expandedIngredients.push({
          name: ing.name,
          quantity: quantityNeededForThisLevel,
          unit: ing.ingredientUnit,
          isSubRecipe: true,
          explicitlySelected: selectedIngredients.has(ing.name),
          autoIncluded: !selectedIngredients.has(ing.name)
        });
        
        // Also expand the sub-recipe to get its ingredients
        const subRecipeExpanded = this.expandRecipe(
          ing.name, 
          quantityNeededForThisLevel, 
          recipeGraph, 
          selectedIngredients, 
          new Set(visited)
        );
        expandedIngredients.push(...subRecipeExpanded);
      } else {
        // Base ingredient
        expandedIngredients.push({
          name: ing.name,
          quantity: quantityNeededForThisLevel,
          unit: ing.ingredientUnit,
          isSubRecipe: false,
          explicitlySelected: selectedIngredients.has(ing.name),
          autoIncluded: false
        });
      }
    });
    
    return expandedIngredients;
  }

  /**
   * Aggregates ingredients by combining quantities for the same ingredient
   * @param {Array} ingredients - Array of ingredients to aggregate
   * @returns {Array} Aggregated ingredients
   */
  static aggregateIngredients(ingredients) {
    const aggregated = new Map();
    
    ingredients.forEach(ing => {
      const key = `${ing.name}-${ing.unit}`;
      
      if (aggregated.has(key)) {
        const existing = aggregated.get(key);
        existing.quantity += ing.quantity;
      } else {
        aggregated.set(key, {
          name: ing.name,
          quantity: ing.quantity,
          unit: ing.unit,
          isSubRecipe: ing.isSubRecipe,
          explicitlySelected: ing.explicitlySelected,
          autoIncluded: ing.autoIncluded
        });
      }
    });
    
    return Array.from(aggregated.values());
  }

  /**
   * Gets unique ingredients from recipe graph
   * @param {Object} recipeGraph - Recipe graph
   * @returns {Array} Array of unique ingredients with metadata
   */
  static getUniqueIngredients(recipeGraph) {
    if (!recipeGraph) return [];
    
    const ingredientMap = new Map();
    
    recipeGraph.recipes.forEach((recipe, recipeName) => {
      recipe.ingredients.forEach(ing => {
        if (!ingredientMap.has(ing.name)) {
          ingredientMap.set(ing.name, {
            name: ing.name,
            quantity: 0,
            unit: ing.ingredientUnit,
            recipes: new Set(),
            isSubRecipe: ing.isSubRecipe,
            isBaseIngredient: !ing.isSubRecipe
          });
        }
        
        const ingredient = ingredientMap.get(ing.name);
        ingredient.recipes.add(recipeName);
      });
    });
    
    return Array.from(ingredientMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }
} 