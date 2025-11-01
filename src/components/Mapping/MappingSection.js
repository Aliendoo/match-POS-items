import React, { useState, useEffect } from 'react';
import Button from '../Common/Button';
import SearchInput from '../Common/SearchInput';
import './MappingSection.css';

const MappingSection = ({
  linkedRecipes,
  selectedIngredients,
  posItems,
  recipeMappings,
  recipeSearchTerms,
  excludedRecipes,
  onRecipeSearchChange,
  onExcludeRecipe,
  onIncludeRecipe,
  onMapRecipe,
  onUnmapRecipe,
  onSaveMappings,
  onGoBackToIngredients,
  onGoBackToUpload,
  onClearData,
  selectedRestaurant,
  restaurantOptions,
  csvData
}) => {
  const [crossedOutRecipes, setCrossedOutRecipes] = useState(new Set());
  const [recipeSearchTerm, setRecipeSearchTerm] = useState('');

  // Get all unique recipes from CSV data that contain selected ingredients
  const getRecipesWithSelectedIngredients = () => {
    if (!csvData || selectedIngredients.size === 0) return [];
    
    const recipesToShow = new Set();
    
    // Add recipes that have selected ingredients (from linkedRecipes)
    linkedRecipes.forEach(recipe => {
      recipesToShow.add(recipe.name);
    });
    
    // Also add selected ingredients that are themselves recipes (sub-recipes)
    selectedIngredients.forEach(ingredientName => {
      // Check if this ingredient is actually a recipe in our data
      if (csvData.some(row => row.RecipeName?.trim() === ingredientName)) {
        recipesToShow.add(ingredientName);
      }
    });
    
    return Array.from(recipesToShow).sort();
  };

  // Filter recipes based on search term
  const getFilteredRecipes = (recipes) => {
    if (!recipeSearchTerm.trim()) return recipes;
    
    const searchLower = recipeSearchTerm.toLowerCase();
    return recipes.filter(recipeName => 
      recipeName.toLowerCase().includes(searchLower)
    );
  };

  // Enhanced suggestion system with better keyword matching
  const getSuggestedPosItems = (recipeName) => {
    if (!posItems.length) return [];
    
    const searchTerm = recipeSearchTerms[recipeName] || recipeName;
    const suggestions = [];
    
    // Split search term into keywords for better matching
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
    
    // Sort by score (highest first) and return top 5 suggestions for compact cards
    return suggestions
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(s => s.item);
  };

  // Get restaurant name
  const getRestaurantName = () => {
    return restaurantOptions.find(r => r.id === selectedRestaurant)?.name || selectedRestaurant;
  };

  // Check if recipe is excluded
  const isRecipeExcluded = (recipeName) => {
    return excludedRecipes.has(recipeName);
  };

  // Get mapping status for a recipe
  const getMappingStatus = (recipeName) => {
    return recipeMappings[recipeName] || [];
  };

  // Get recipe info for display
  const getRecipeInfo = (recipeName) => {
    const linkedRecipe = linkedRecipes.find(recipe => recipe.name === recipeName);
    if (linkedRecipe) {
      return linkedRecipe;
    }
    
    // This shouldn't happen now since we only show recipes with selected ingredients
    return {
      name: recipeName,
      ingredients: new Set(),
      totalIngredients: 0,
      subRecipesUsed: [],
      hasSelectedIngredients: false
    };
  };

  // Cross out recipe
  const crossOutRecipe = (recipeName) => {
    setCrossedOutRecipes(prev => new Set([...prev, recipeName]));
  };

  // Restore crossed out recipe
  const restoreRecipe = (recipeName) => {
    setCrossedOutRecipes(prev => {
      const newSet = new Set(prev);
      newSet.delete(recipeName);
      return newSet;
    });
  };

  const recipesWithIngredients = getRecipesWithSelectedIngredients();
  
  // Get all mappings as individual entries for display
  const getAllMappings = () => {
    const mappings = [];
    Object.entries(recipeMappings).forEach(([recipeName, posItems]) => {
      posItems.forEach(posItem => {
        mappings.push({ recipeName, posItem });
      });
    });
    return mappings;
  };
  
  const allMappings = getAllMappings();
  // Filter by recipe name first, then get all mappings for those recipes
  const filteredRecipeNames = getFilteredRecipes(Object.keys(recipeMappings));
  const filteredMappings = allMappings.filter(mapping => 
    filteredRecipeNames.includes(mapping.recipeName)
  );
  
  const activeRecipes = getFilteredRecipes(recipesWithIngredients.filter(recipeName => 
    !crossedOutRecipes.has(recipeName)
  ));
  const filteredCrossedOutRecipes = getFilteredRecipes(Array.from(crossedOutRecipes));

  return (
    <div className="mapping-section">
      <div className="mapping-header">
        <div className="mapping-info">
          <h2>Recipe to POS Mapping</h2>
          <p>Map your recipes to {getRestaurantName()} POS system items</p>
        </div>
        
        <div className="mapping-actions">
          <Button onClick={onSaveMappings} variant="primary">
            Save Mappings
          </Button>
          <Button onClick={onGoBackToIngredients} variant="secondary">
            Back to Ingredients
          </Button>
          <Button onClick={onGoBackToUpload} variant="secondary">
            Back to Upload
          </Button>
          <Button onClick={onClearData} variant="danger">
            Clear All Data
          </Button>
        </div>
      </div>

      <div className="mapping-content">
        {/* Recipe Search Bar */}
        <div className="recipe-search-section">
          <SearchInput
            value={recipeSearchTerm}
            onChange={(e) => setRecipeSearchTerm(e.target.value)}
            placeholder="Search recipes..."
            className="recipe-search-input"
          />
          {recipeSearchTerm && (
            <Button
              variant="outline"
              size="small"
              onClick={() => setRecipeSearchTerm('')}
              className="clear-search-btn"
              title="Clear search"
            >
              ✕
            </Button>
          )}
        </div>

        {/* Mapped Recipes Section - Top */}
        {filteredMappings.length > 0 && (
          <div className="mapped-recipes-section">
            <div className="summary-header">
              <h3>✅ Mapped Recipes ({filteredMappings.length})</h3>
              <Button
                variant="outline"
                size="small"
                onClick={() => {
                  // Unmap all recipes
                  Object.keys(recipeMappings).forEach(recipeName => {
                    recipeMappings[recipeName].forEach(posItem => {
                      onUnmapRecipe(recipeName, posItem);
                    });
                  });
                }}
                className="clear-mappings-btn"
              >
                Unmap All
              </Button>
            </div>
            
            <div className="mapped-recipes-list">
              {filteredMappings.map((mapping, index) => {
                const recipe = getRecipeInfo(mapping.recipeName);
                return (
                  <div key={`${mapping.recipeName}-${mapping.posItem}-${index}`} className="mapped-recipe-item">
                    <span className="recipe-name">{mapping.recipeName}</span>
                    <span className="mapped-to-pos">→ {mapping.posItem}</span>
                    <span className="ingredient-count">({recipe.ingredients.size} selected ingredients)</span>
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => onUnmapRecipe(mapping.recipeName, mapping.posItem)}
                      className="unmap-btn"
                      title={`Unmap ${mapping.recipeName} from ${mapping.posItem}`}
                    >
                      ✕
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Crossed Out Recipes Section */}
        {filteredCrossedOutRecipes.length > 0 && (
          <div className="crossed-out-section">
            <div className="summary-header">
              <h3>❌ Crossed Out Recipes ({filteredCrossedOutRecipes.length})</h3>
              <Button
                variant="outline"
                size="small"
                onClick={() => {
                  // Restore all crossed out recipes
                  Array.from(crossedOutRecipes).forEach(recipeName => {
                    restoreRecipe(recipeName);
                  });
                }}
                className="restore-all-btn"
              >
                Restore All
              </Button>
            </div>
            
            <div className="crossed-out-recipes-grid">
              {filteredCrossedOutRecipes.map((recipeName) => (
                <div key={recipeName} className="crossed-out-recipe-tag">
                  <div className="tag-content">
                    <span className="recipe-name">{recipeName}</span>
                    <span className="crossed-out-status">Crossed out</span>
                  </div>
                  <Button
                    variant="outline"
                    size="small"
                    onClick={() => restoreRecipe(recipeName)}
                    className="restore-btn"
                    title={`Restore ${recipeName}`}
                  >
                    ↻
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active Recipes Section */}
        <div className="active-recipes-section">
          <h3>📝 Active Recipes ({activeRecipes.length})</h3>
          
          {activeRecipes.length > 0 ? (
            <div className="recipes-grid active-grid">
              {activeRecipes.map((recipeName) => {
                const recipe = getRecipeInfo(recipeName);
                const isExcluded = isRecipeExcluded(recipeName);
                const mappedPosItems = getMappingStatus(recipeName);
                const suggestions = getSuggestedPosItems(recipeName);
                
                return (
                  <div key={recipeName} className={`recipe-card active-card ${isExcluded ? 'excluded' : ''}`}>
                    <div className="card-header">
                      <h4>{recipeName}</h4>
                      <div className="card-actions">
                        <Button
                          onClick={() => crossOutRecipe(recipeName)}
                          variant="outline"
                          size="small"
                          className="cross-out-btn"
                          title="Cross out this recipe"
                        >
                          ❌
                        </Button>
                      </div>
                    </div>
                    
                    <div className="card-content">
                      {/* POS Mapping Section */}
                      <div className="pos-mapping-compact">
                        <SearchInput
                          value={recipeSearchTerms[recipeName] || ''}
                          onChange={(e) => onRecipeSearchChange(recipeName, e.target.value)}
                          placeholder="Search POS items..."
                          className="compact-search"
                        />
                        
                        {suggestions.length > 0 && (
                          <div className="suggestions-compact">
                            <div className="suggestion-buttons">
                              {suggestions.map((suggestion) => (
                                <Button
                                  key={suggestion}
                                  onClick={() => onMapRecipe(recipeName, suggestion)}
                                  variant="outline"
                                  size="small"
                                  disabled={mappedPosItems.includes(suggestion)}
                                  className={mappedPosItems.includes(suggestion) ? 'mapped' : ''}
                                >
                                  {suggestion}
                                </Button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Mapping Status - Only show when mapped */}
                        {mappedPosItems.length > 0 && (
                          <div className="mapping-status-compact">
                            <div className="mapped-status">
                              <div className="mapped-pos-items">
                                {mappedPosItems.map((posItem, index) => (
                                  <div key={posItem} className="mapped-pos-item">
                                    <span className="mapped-label">✅ {posItem}</span>
                                    <Button
                                      variant="outline"
                                      size="small"
                                      onClick={() => onUnmapRecipe(recipeName, posItem)}
                                      className="unmap-pos-btn"
                                      title={`Unmap ${posItem}`}
                                    >
                                      ✕
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Excluded Recipe Controls */}
                      {isExcluded && (
                        <div className="excluded-controls">
                          <span className="excluded-label">Excluded</span>
                          <Button
                            onClick={() => onIncludeRecipe(recipeName)}
                            variant="secondary"
                            size="small"
                          >
                            Include
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="no-active-recipes">
              <p>No active recipes to map</p>
              <p>All recipes are either mapped or crossed out</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MappingSection; 