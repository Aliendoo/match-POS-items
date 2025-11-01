import React, { useState, useCallback, useMemo, useEffect } from 'react';
import Papa from 'papaparse';
import TopNavigation from './components/Layout/TopNavigation';
import MainLayout from './components/Layout/MainLayout';
import RestaurantSelection from './components/Upload/RestaurantSelection';
import FileUpload from './components/Upload/FileUpload';
import DataPreview from './components/Data/DataPreview';
import IngredientsSection from './components/Ingredients/IngredientsSection';
import MappingSection from './components/Mapping/MappingSection';
import { useRecipeData } from './hooks/useRecipeData';
import { useMappingState } from './hooks/useMappingState';
import { MappingService } from './services/MappingService';
import { RESTAURANT_OPTIONS, ERROR_MESSAGES } from './constants';
import './App.css';

function App() {
  // State management
  const [csvData, setCsvData] = useState(null);
  const [fileName, setFileName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState('upload'); // 'upload', 'ingredients', or 'mapping'
  const [selectedIngredients, setSelectedIngredients] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [posItems, setPosItems] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState('');

  // Custom hooks
  const { recipeGraph, uniqueIngredients, linkedRecipes, expandRecipe, aggregateIngredients } = useRecipeData(csvData, selectedIngredients);
  const { 
    recipeMappings, 
    recipeSearchTerms, 
    excludedRecipes,
    addMapping,
    removeMapping,
    updateRecipeSearchTerm,
    excludeRecipe,
    includeRecipe,
    clearAllMappings
  } = useMappingState();





  // Load POS items from CSV based on selected restaurant
  useEffect(() => {
    const loadPosItems = async () => {
      if (!selectedRestaurant || currentStep !== 'mapping') return;
      
      const restaurant = RESTAURANT_OPTIONS.find(r => r.id === selectedRestaurant);
      if (!restaurant) return;

      try {
        const response = await fetch(`/${restaurant.file}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const csvText = await response.text();
        
        Papa.parse(csvText, {
          header: true,
          complete: (results) => {
            const items = results.data
              .map(row => row.item_name)
              .filter(name => name && name.trim() !== '')
              .sort();
            setPosItems(items);
          },
          error: (error) => {
            console.error('Papa parse error:', error);
          }
        });
      } catch (error) {
        console.error(`Error loading POS items for ${restaurant.name}:`, error);
      }
    };

    loadPosItems();
  }, [currentStep, selectedRestaurant]);

  // Event handlers
  const handleFileUpload = (file, errorMessage = '') => {
    setError(errorMessage);
    setIsLoading(true);
    
    if (file && file.type === 'text/csv') {
      setFileName(file.name);
      
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          setIsLoading(false);
          if (results.errors.length > 0) {
            setError('Error parsing CSV file. Please check the file format.');
          } else {
            setCsvData(results.data);
          }
        },
        error: (error) => {
          setIsLoading(false);
          setError('Error reading file: ' + error.message);
        }
      });
    } else {
      setIsLoading(false);
      setError('Please upload a valid CSV file.');
    }
  };

  const handleIngredientToggle = (ingredientName) => {
    const newSelected = new Set(selectedIngredients);
    if (newSelected.has(ingredientName)) {
      newSelected.delete(ingredientName);
    } else {
      newSelected.add(ingredientName);
    }
    setSelectedIngredients(newSelected);
  };

  const handleSelectAll = () => {
    const filteredIngredients = searchTerm
      ? uniqueIngredients.filter(ingredient =>
          ingredient.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : uniqueIngredients;

    if (selectedIngredients.size === filteredIngredients.length) {
      setSelectedIngredients(new Set());
    } else {
      setSelectedIngredients(new Set(filteredIngredients.map(ing => ing.name)));
    }
  };

  // UPDATED saveMappings function that separates explicitly selected vs auto-included
  const saveMappings = () => {
    const selectedRestaurantName = RESTAURANT_OPTIONS.find(r => r.id === selectedRestaurant)?.name || selectedRestaurant;
    
    const mappingsData = MappingService.exportMappings(
      recipeMappings, 
      selectedRestaurantName, 
      recipeGraph, 
      selectedIngredients
    );
    
    const blob = new Blob([JSON.stringify(mappingsData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `recipe-pos-mappings-${selectedRestaurant}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const clearData = () => {
    setCsvData(null);
    setFileName('');
    setError('');
    setCurrentStep('upload');
    setSelectedIngredients(new Set());
    setSearchTerm('');
    clearAllMappings();
    setSelectedRestaurant('');
  };

  // Navigation handlers
  const goToMapping = () => {
    if (!selectedRestaurant) {
      setError('Please select a restaurant before proceeding to mapping.');
      return;
    }
    setCurrentStep('mapping');
  };
  const goBackToIngredients = () => setCurrentStep('ingredients');
  const goBackToUpload = () => {
    setCurrentStep('upload');
    setSelectedIngredients(new Set());
    setSearchTerm('');
    clearAllMappings();
    setSelectedRestaurant('');
  };

  // Get current page info
  const getPageInfo = () => {
    switch (currentStep) {
      case 'upload':
        return { title: 'Recipe CSV Upload', subtitle: 'Upload your recipe CSV file to extract and select ingredients' };
      case 'ingredients':
        return { title: 'Recipe Ingredient Selection', subtitle: 'Select the ingredients you want to include' };
      case 'mapping':
        return { title: 'Recipe to POS Mapping', subtitle: `Map your recipes to ${RESTAURANT_OPTIONS.find(r => r.id === selectedRestaurant)?.name || selectedRestaurant} POS system items` };
      default:
        return { title: 'Recipe CSV Upload', subtitle: 'Upload your recipe CSV file' };
    }
  };

  const pageInfo = getPageInfo();

  // Mapping-related handlers (now using hooks)
  const handleRecipeSearchChange = updateRecipeSearchTerm;
  const handleExcludeRecipe = excludeRecipe;
  const handleIncludeRecipe = includeRecipe;
  const handleMapRecipe = addMapping;
  const handleUnmapRecipe = removeMapping;

  // Render the main content based on current step
  const renderMainContent = () => {
    if (currentStep === 'mapping') {
      return (
        <MappingSection
          linkedRecipes={linkedRecipes}
          selectedIngredients={selectedIngredients}
          posItems={posItems}
          recipeMappings={recipeMappings}
          recipeSearchTerms={recipeSearchTerms}
          excludedRecipes={excludedRecipes}
          onRecipeSearchChange={handleRecipeSearchChange}
          onExcludeRecipe={handleExcludeRecipe}
          onIncludeRecipe={handleIncludeRecipe}
          onMapRecipe={handleMapRecipe}
          onUnmapRecipe={handleUnmapRecipe}
          onSaveMappings={saveMappings}
          onGoBackToIngredients={goBackToIngredients}
          onGoBackToUpload={goBackToUpload}
          onClearData={clearData}
          selectedRestaurant={selectedRestaurant}
          restaurantOptions={RESTAURANT_OPTIONS}
          csvData={csvData}
        />
      );
    }



    if (currentStep === 'ingredients') {
      return (
        <IngredientsSection
          uniqueIngredients={uniqueIngredients}
          selectedIngredients={selectedIngredients}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onIngredientToggle={handleIngredientToggle}
          onSelectAll={handleSelectAll}
          onGoToMapping={goToMapping}
          onGoBackToUpload={goBackToUpload}
          onClearData={clearData}
          linkedRecipesCount={linkedRecipes.length}
          recipeGraph={recipeGraph}
        />
      );
    }

    // Upload step (default)
    return (
      <>
        <RestaurantSelection
          selectedRestaurant={selectedRestaurant}
          onRestaurantSelect={setSelectedRestaurant}
        />
        
        <FileUpload
          onFileUpload={handleFileUpload}
          isLoading={isLoading}
          fileName={fileName}
          csvData={csvData}
          error={error}
        />

        <DataPreview
          csvData={csvData}
          fileName={fileName}
          onClearData={clearData}
          onProceedToIngredients={() => setCurrentStep('ingredients')}
          selectedRestaurant={selectedRestaurant}
        />
      </>
    );
  };

  return (
    <div className="App">
      <TopNavigation pageTitle={pageInfo.title} />
      
      <MainLayout>
        <div className="content-header">
          <h1 className="content-title">{pageInfo.title}</h1>
          <p className="content-subtitle">{pageInfo.subtitle}</p>
        </div>

        {renderMainContent()}
      </MainLayout>
    </div>
  );
}

export default App;