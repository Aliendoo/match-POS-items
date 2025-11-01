# React Component Structure Documentation

This document outlines the clean, modular component structure implemented for the CSV Upload Application.

## 🏗️ Architecture Overview

The application has been refactored from a monolithic single-file component into a well-organized, reusable component architecture following React best practices.

## 📁 Component Organization

### Layout Components (`/components/Layout/`)
Components responsible for the overall page structure and navigation.

- **`TopNavigation.js`** - Main navigation bar with CLEARCOGS branding
- **`Sidebar.js`** - Left sidebar navigation menu
- **`MainLayout.js`** - Wrapper component that combines sidebar and main content area

### Common Components (`/components/Common/`)
Reusable UI components used throughout the application.

- **`Button.js`** - Configurable button component with multiple variants (primary, secondary, danger)
- **`SearchInput.js`** - Search input field with icon and consistent styling

### Upload Components (`/components/Upload/`)
Components handling file upload and restaurant selection functionality.

- **`FileUpload.js`** - Drag-and-drop CSV file upload with loading states and error handling
- **`RestaurantSelection.js`** - Restaurant selection interface for POS mapping

### Data Components (`/components/Data/`)
Components for displaying and managing uploaded data.

- **`DataPreview.js`** - Table view of uploaded CSV data with statistics

### Ingredients Components (`/components/Ingredients/`)
Components for ingredient selection and management.

- **`IngredientCard.js`** - Individual ingredient display card with selection functionality
- **`IngredientsSection.js`** - Complete ingredient selection interface with search and bulk actions

### Recipes Components (`/components/Recipes/`)
Components for recipe display and management.

- **`RecipeCard.js`** - Individual recipe display card showing ingredients and sub-recipes
- **`RecipesSection.js`** - Complete recipe results interface with navigation

## 🎯 Key Benefits

### 1. **Separation of Concerns**
- Each component has a single, well-defined responsibility
- Business logic is separated from presentation logic
- State management is centralized in the main App component

### 2. **Reusability**
- Common components like `Button` and `SearchInput` can be used anywhere
- Layout components provide consistent structure across the application
- Component props are well-defined and documented

### 3. **Maintainability**
- Easy to locate and modify specific functionality
- CSS is co-located with components for better organization
- Clear component hierarchy makes debugging easier

### 4. **Scalability**
- New features can be added as new components
- Existing components can be extended without affecting others
- Component composition allows for flexible layouts

## 🔧 Component Usage Examples

### Using the Button Component
```jsx
import { Button } from './components';

// Primary button
<Button onClick={handleClick}>Save Changes</Button>

// Secondary button
<Button variant="secondary" onClick={handleCancel}>Cancel</Button>

// Disabled button
<Button disabled={!isValid}>Submit</Button>
```

### Using the SearchInput Component
```jsx
import { SearchInput } from './components';

<SearchInput
  value={searchTerm}
  onChange={setSearchTerm}
  placeholder="Search ingredients..."
/>
```

### Using Layout Components
```jsx
import { TopNavigation, MainLayout } from './components';

function App() {
  return (
    <div className="App">
      <TopNavigation pageTitle="My Page" />
      <MainLayout>
        {/* Your page content here */}
      </MainLayout>
    </div>
  );
}
```

## 📝 CSS Organization

Each component has its own CSS file that contains:
- Component-specific styles
- Responsive design rules
- State-based styling (hover, active, disabled, etc.)

The main `App.css` file contains:
- Global styles and CSS reset
- Layout-specific styles that span multiple components
- Utility classes

## 🚀 Best Practices Implemented

1. **Props Validation**: Components use clear prop interfaces
2. **Event Handling**: Consistent event handler patterns
3. **State Management**: Centralized state in parent components
4. **Error Handling**: Proper error states and user feedback
5. **Loading States**: Loading indicators for async operations
6. **Responsive Design**: Mobile-first responsive layouts
7. **Accessibility**: Proper ARIA labels and keyboard navigation

## 🔄 Migration Notes

The original monolithic `App.js` file has been refactored to:
- Use the new component structure
- Maintain all existing functionality
- Improve code organization and readability
- Enable easier testing and maintenance

All existing features remain intact while providing a much cleaner, more maintainable codebase. 