import { useMemo, useCallback } from 'react';
import { RecipeService } from '../services/RecipeService';

/**
 * Custom hook for managing recipe data processing
 * @param {Array} csvData - Parsed CSV data
 * @param {Set} selectedIngredients - Selected ingredients
 * @returns {Object} Recipe data and processing functions
 */
export const useRecipeData = (csvData, selectedIngredients) => {
  // Build recipe graph from CSV data
  const recipeGraph = useMemo(() => {
    return RecipeService.buildRecipeGraph(csvData);
  }, [csvData]);

  // Get unique ingredients from recipe graph
  const uniqueIngredients = useMemo(() => {
    return RecipeService.getUniqueIngredients(recipeGraph);
  }, [recipeGraph]);

  // Expand recipe function
  const expandRecipe = useCallback((recipeName, targetQuantity = 1, visited = new Set()) => {
    return RecipeService.expandRecipe(recipeName, targetQuantity, recipeGraph, selectedIngredients, visited);
  }, [recipeGraph, selectedIngredients]);

  // Aggregate ingredients function
  const aggregateIngredients = useCallback((ingredients) => {
    return RecipeService.aggregateIngredients(ingredients);
  }, []);

  // Get linked recipes (recipes that contain selected ingredients)
  const linkedRecipes = useMemo(() => {
    if (!csvData || selectedIngredients.size === 0) return [];
    
    const recipeMap = new Map();
    
    recipeGraph.recipes.forEach((recipe, recipeName) => {
      const expandedIngredients = expandRecipe(recipeName, 1);
      const aggregatedIngredients = aggregateIngredients(expandedIngredients);
      
      const matchingIngredients = new Set();
      let totalBaseIngredients = 0;
      
      aggregatedIngredients.forEach(ing => {
        totalBaseIngredients++;
        if (selectedIngredients.has(ing.name)) {
          matchingIngredients.add(ing.name);
        }
      });
      
      if (matchingIngredients.size > 0) {
        recipeMap.set(recipeName, {
          name: recipeName,
          ingredients: matchingIngredients,
          totalIngredients: totalBaseIngredients,
          expandedIngredients: aggregatedIngredients,
          subRecipesUsed: recipe.ingredients.filter(ing => ing.isSubRecipe).map(ing => ing.name)
        });
      }
    });
    
    return Array.from(recipeMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [csvData, selectedIngredients, recipeGraph, expandRecipe, aggregateIngredients]);

  return {
    recipeGraph,
    uniqueIngredients,
    linkedRecipes,
    expandRecipe,
    aggregateIngredients
  };
}; 