import React from 'react';
import Button from '../Common/Button';
import './DataPreview.css';

const DataPreview = ({ csvData, fileName, onClearData, onProceedToIngredients, selectedRestaurant }) => {
  if (!csvData) return null;

  return (
    <div className="data-section">
      <div className="data-header">
        <h2>Recipe Data Preview</h2>
        <div className="data-actions">
          <Button 
            onClick={onProceedToIngredients}
            disabled={!selectedRestaurant}
          >
            🥘 Select Ingredients
          </Button>
          <Button 
            variant="secondary"
            onClick={onClearData}
          >
            🗑️ Clear Data
          </Button>
        </div>
      </div>
      
      {!selectedRestaurant && (
        <div className="restaurant-warning">
          <p>⚠️ Please select a restaurant above before proceeding to ingredient selection</p>
        </div>
      )}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Recipe Name</th>
              <th>Ingredient Name</th>
              <th>Quantity</th>
              <th>Unit</th>
            </tr>
          </thead>
          <tbody>
            {csvData.slice(0, 10).map((row, rowIndex) => (
              <tr key={rowIndex}>
                <td>{row.RecipeName || 'N/A'}</td>
                <td>{row.IngName || 'N/A'}</td>
                <td>{row.IngQty || 'N/A'}</td>
                <td>{row.IngUofM || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {csvData.length > 10 && (
          <p className="table-note">
            Showing first 10 rows of {csvData.length} total recipe entries
          </p>
        )}
      </div>

      <div className="data-stats">
        <div className="stat-card">
          <h4>Total Recipe Entries</h4>
          <span>{csvData.length}</span>
        </div>
        <div className="stat-card">
          <h4>File Name</h4>
          <span>{fileName}</span>
        </div>
      </div>
    </div>
  );
};

export default DataPreview; 