// Restaurant options for POS mapping
export const RESTAURANT_OPTIONS = [
  { id: 'palenque', name: 'Palenque', file: 'name_key (1).csv' },
  { id: 'tiki_taco', name: 'Tiki Taco', file: 'name_key (1).csv' }
];

// CSV column mappings
export const CSV_COLUMNS = {
  RECIPE_NAME: 'RecipeName',
  INGREDIENT_NAME: 'IngName',
  BATCH_SIZE: 'Textbox19',
  BATCH_UNIT: 'Textbox20',
  INGREDIENT_QTY: 'IngQty',
  INGREDIENT_UNIT: 'IngUofM'
};

// Application configuration
export const APP_CONFIG = {
  maxSuggestions: 5,
  defaultBatchSize: 1,
  supportedFileTypes: ['.csv'],
  maxFileSize: '10MB',
  defaultQuantity: 1
};

// Error messages
export const ERROR_MESSAGES = {
  INVALID_CSV: 'CSV file must contain RecipeName, IngName, IngQty columns',
  MISSING_RESTAURANT: 'Please select a restaurant before proceeding',
  NO_INGREDIENTS: 'No ingredients found in the uploaded file',
  FILE_TOO_LARGE: 'File size exceeds maximum allowed size',
  INVALID_FILE_TYPE: 'Please upload a valid CSV file'
};

// UI constants
export const UI_CONSTANTS = {
  CARD_PADDING: { horizontal: 16, vertical: 12 },
  SUGGESTION_LIMIT: 5,
  SEARCH_DEBOUNCE: 300
}; 