import React from 'react';
import './IngredientCard.css';

const IngredientCard = ({ ingredient, isSelected, onToggle }) => {
  const { name, quantity, unit, recipes, isSubRecipe, isBaseIngredient } = ingredient;

  return (
    <div 
      className={`ingredient-card ${isSelected ? 'selected' : ''}`}
      onClick={() => onToggle(name)}
    >
      <div className="ingredient-checkbox">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggle(name)}
          onClick={(e) => e.stopPropagation()}
        />
      </div>
      <div className="ingredient-info">
        <h3>{name}</h3>
        <div className="ingredient-type">
          {isSubRecipe ? (
            <span className="type-badge sub-recipe-badge">📦 Sub-Recipe</span>
          ) : (
            <span className="type-badge base-ingredient-badge">🥘 Base Ingredient</span>
          )}
        </div>

        <p className="recipe-count">
          Used in {recipes.size} recipe{recipes.size !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  );
};

export default IngredientCard; 