import React from 'react';
import './SearchInput.css';

const SearchInput = ({ 
  value, 
  onChange, 
  placeholder = 'Search...', 
  className = '',
  ...props 
}) => {
  return (
    <div className={`search-container ${className}`}>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="search-input"
        {...props}
      />
      <span className="search-icon">🔍</span>
    </div>
  );
};

export default SearchInput; 