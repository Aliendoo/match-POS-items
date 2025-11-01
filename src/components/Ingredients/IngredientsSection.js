import React from 'react';
import SearchInput from '../Common/SearchInput';
import Button from '../Common/Button';
import IngredientCard from './IngredientCard';
import './IngredientsSection.css';

const IngredientsSection = ({
  uniqueIngredients,
  selectedIngredients,
  searchTerm,
  onSearchChange,
  onIngredientToggle,
  onSelectAll,
  onGoToMapping,
  onGoBackToUpload,
  onClearData,
  linkedRecipesCount,
  recipeGraph
}) => {
  const filteredIngredients = searchTerm
    ? uniqueIngredients.filter(ingredient =>
        ingredient.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : uniqueIngredients;

  // Get selected ingredients with their details
  const selectedIngredientsList = uniqueIngredients.filter(ingredient => 
    selectedIngredients.has(ingredient.name)
  );

  return (
    <div className="ingredients-section">
      {/* Selected Ingredients Summary - Top */}
      {selectedIngredients.size > 0 && (
        <div className="selected-ingredients-summary">
          <div className="summary-header">
            <h3>✅ Selected Ingredients ({selectedIngredients.size})</h3>
            <Button
              variant="outline"
              size="small"
              onClick={() => {
                // Clear all selected ingredients
                selectedIngredientsList.forEach(ingredient => {
                  onIngredientToggle(ingredient.name);
                });
              }}
              className="clear-selection-btn"
            >
              Clear All
            </Button>
          </div>
          
          <div className="selected-ingredients-grid">
            {selectedIngredientsList.map((ingredient) => (
              <div key={ingredient.name} className="selected-ingredient-tag">
                <div className="tag-content">
                  <span className="ingredient-name">{ingredient.name}</span>
                  <span className={`ingredient-type ${ingredient.isSubRecipe ? 'sub-recipe' : 'base-ingredient'}`}>
                    {ingredient.isSubRecipe ? '📦 Sub-Recipe' : '🥘 Base'}
                  </span>
                  <span className="recipe-count">
                    {ingredient.recipes.size} recipe{ingredient.recipes.size !== 1 ? 's' : ''}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => onIngredientToggle(ingredient.name)}
                  className="remove-ingredient-btn"
                  title={`Remove ${ingredient.name}`}
                >
                  ✕
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="ingredients-header">
        <div className="ingredients-info">
          <h2>Available Ingredients</h2>
          <p>{uniqueIngredients.length} unique ingredients found</p>
          <p>{selectedIngredients.size} ingredients selected</p>
          <p>📊 Recipe Analysis: {recipeGraph.recipes.size} recipes, {recipeGraph.subRecipes.size} sub-recipes, {recipeGraph.baseIngredients.size} base ingredients</p>
          <p>🥘 Selectable: {uniqueIngredients.filter(ing => !ing.isSubRecipe).length} base ingredients + {uniqueIngredients.filter(ing => ing.isSubRecipe).length} sub-recipes</p>
        </div>
        
        <div className="ingredients-actions">
          <Button 
            variant="secondary"
            onClick={onSelectAll}
          >
            {selectedIngredients.size === filteredIngredients.length ? 'Deselect All' : 'Select All'}
          </Button>
          <Button 
            onClick={onGoToMapping}
            disabled={selectedIngredients.size === 0}
          >
            🔗 Map to POS Items ({linkedRecipesCount})
          </Button>
          <Button 
            variant="secondary"
            onClick={onGoBackToUpload}
          >
            🔄 Upload New File
          </Button>
          <Button 
            variant="secondary"
            onClick={onClearData}
          >
            🗑️ Clear All
          </Button>
        </div>
      </div>

      <div className="search-section">
        <SearchInput
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search ingredients..."
        />
        {searchTerm && (
          <p className="search-results">
            Showing {filteredIngredients.length} of {uniqueIngredients.length} ingredients
          </p>
        )}
      </div>

      <div className="ingredients-grid">
        {filteredIngredients.map((ingredient, index) => (
          <IngredientCard
            key={index}
            ingredient={ingredient}
            isSelected={selectedIngredients.has(ingredient.name)}
            onToggle={onIngredientToggle}
          />
        ))}
      </div>

      {filteredIngredients.length === 0 && (
        <div className="no-results">
          <p>No ingredients found matching "{searchTerm}"</p>
          <Button 
            variant="secondary"
            onClick={() => onSearchChange('')}
          >
            Clear Search
          </Button>
        </div>
      )}
    </div>
  );
};

export default IngredientsSection; 