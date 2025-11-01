import { useState, useCallback } from 'react';
import { MappingService } from '../services/MappingService';

/**
 * Custom hook for managing mapping state
 * @returns {Object} Mapping state and handlers
 */
export const useMappingState = () => {
  const [recipeMappings, setRecipeMappings] = useState({});
  const [recipeSearchTerms, setRecipeSearchTerms] = useState({});
  const [excludedRecipes, setExcludedRecipes] = useState(new Set());

  // Add mapping between recipe and POS item
  const addMapping = useCallback((recipeName, posItem) => {
    setRecipeMappings(prev => MappingService.addMapping(prev, recipeName, posItem));
  }, []);

  // Remove mapping between recipe and POS item
  const removeMapping = useCallback((recipeName, posItem) => {
    setRecipeMappings(prev => MappingService.removeMapping(prev, recipeName, posItem));
  }, []);

  // Update recipe search term
  const updateRecipeSearchTerm = useCallback((recipeName, searchTerm) => {
    setRecipeSearchTerms(prev => ({
      ...prev,
      [recipeName]: searchTerm
    }));
  }, []);

  // Exclude recipe from mapping
  const excludeRecipe = useCallback((recipeName) => {
    setExcludedRecipes(prev => new Set([...prev, recipeName]));
    
    // Remove any existing mappings for this recipe
    setRecipeMappings(prev => {
      const newMappings = { ...prev };
      if (newMappings[recipeName]) {
        delete newMappings[recipeName];
      }
      return newMappings;
    });
  }, []);

  // Include recipe back in mapping
  const includeRecipe = useCallback((recipeName) => {
    setExcludedRecipes(prev => {
      const newExcluded = new Set(prev);
      newExcluded.delete(recipeName);
      return newExcluded;
    });
  }, []);

  // Clear all mappings
  const clearAllMappings = useCallback(() => {
    setRecipeMappings({});
    setRecipeSearchTerms({});
  }, []);

  // Get mappings for a specific recipe
  const getMappingsForRecipe = useCallback((recipeName) => {
    return MappingService.getMappingsForRecipe(recipeMappings, recipeName);
  }, [recipeMappings]);

  // Validate a mapping
  const validateMapping = useCallback((recipeName, posItem) => {
    return MappingService.validateMapping(recipeName, posItem, recipeMappings);
  }, [recipeMappings]);

  return {
    // State
    recipeMappings,
    recipeSearchTerms,
    excludedRecipes,
    
    // Actions
    addMapping,
    removeMapping,
    updateRecipeSearchTerm,
    excludeRecipe,
    includeRecipe,
    clearAllMappings,
    
    // Queries
    getMappingsForRecipe,
    validateMapping
  };
}; 