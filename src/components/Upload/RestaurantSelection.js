import React from 'react';
import './RestaurantSelection.css';

const restaurantOptions = [
  { id: 'palenque', name: 'Palenque', file: 'name_key (1).csv' },
  { id: 'tiki_taco', name: 'Tiki Taco', file: 'name_key (1).csv' }
];

const RestaurantSelection = ({ selectedRestaurant, onRestaurantSelect }) => {
  return (
    <div className="restaurant-selection">
      <div className="restaurant-title">
        <h2>🏪 Select Restaurant for POS Mapping *</h2>
        <p>Choose which restaurant's POS system you want to map recipes to</p>
        <p className="required-note">* Required before proceeding</p>
      </div>

      <div className="restaurant-options">
        {restaurantOptions.map((restaurant) => (
          <div 
            key={restaurant.id}
            className={`restaurant-option ${selectedRestaurant === restaurant.id ? 'selected' : ''}`}
            onClick={() => onRestaurantSelect(restaurant.id)}
          >
            <div className="restaurant-radio">
              <input
                type="radio"
                name="restaurant"
                id={restaurant.id}
                checked={selectedRestaurant === restaurant.id}
                onChange={() => onRestaurantSelect(restaurant.id)}
              />
            </div>
            <div className="restaurant-info">
              <h3>{restaurant.name}</h3>
              <p>POS items from {restaurant.file}</p>
            </div>
          </div>
        ))}
      </div>

      {!selectedRestaurant && (
        <div className="restaurant-warning">
          <p>⚠️ Please select a restaurant before uploading your recipe file</p>
        </div>
      )}
    </div>
  );
};

export default RestaurantSelection; 