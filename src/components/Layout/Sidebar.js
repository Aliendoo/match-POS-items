import React from 'react';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        <div className="sidebar-item">
          <a href="#" className="sidebar-link">
            <span className="sidebar-icon">🔄</span>
            Usage
          </a>
        </div>
        <div className="sidebar-item">
          <a href="#" className="sidebar-link active">
            <span className="sidebar-icon">🍽️</span>
            Menu
            <div className="sidebar-badge">2</div>
          </a>
        </div>
        <div className="sidebar-item">
          <a href="#" className="sidebar-link">
            <span className="sidebar-icon">🥘</span>
            Ingredients
            <div className="sidebar-badge">3</div>
          </a>
        </div>
        <div className="sidebar-item">
          <a href="#" className="sidebar-link">
            <span className="sidebar-icon">📋</span>
            Prep Sheets
          </a>
        </div>
        <div className="sidebar-item">
          <a href="#" className="sidebar-link">
            <span className="sidebar-icon">✉️</span>
            Email Preview
          </a>
        </div>
        <div className="sidebar-item">
          <a href="#" className="sidebar-link">
            <span className="sidebar-icon">👥</span>
            Recipients
          </a>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar; 