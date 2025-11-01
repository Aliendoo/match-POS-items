import React from 'react';
import './TopNavigation.css';

const TopNavigation = ({ pageTitle }) => {
  return (
    <nav className="top-nav">
      <div className="nav-left">
        <a href="#" className="nav-logo">CLEARCOGS</a>
        <span className="nav-title">{pageTitle}</span>
      </div>
      
      <div className="nav-center">
        <select className="nav-select">
          <option>Dinosaur B...</option>
        </select>
        <select className="nav-select">
          <option>Harlem</option>
        </select>
        <input 
          type="text" 
          placeholder="Search..." 
          className="nav-search"
        />
      </div>
      
      <div className="nav-right">
        <div className="user-avatar">
          UN
          <div className="notification-badge">4</div>
        </div>
      </div>
    </nav>
  );
};

export default TopNavigation; 