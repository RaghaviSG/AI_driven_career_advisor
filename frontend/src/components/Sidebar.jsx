import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: '📊' },
    { name: 'Upload Data', path: '/upload', icon: '📤' },
    { name: 'Optimize', path: '/optimize', icon: '🎯' },
    { name: 'History', path: '/history', icon: '📜' },
  ];

  return (
    <div className="w-64 h-screen bg-dark-card border-r border-dark-border fixed left-0 top-0 z-10">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-neon-blue mb-2">
          AI Process Advisor
        </h1>
        <p className="text-gray-400 text-sm">Optimization Dashboard</p>
      </div>

      <nav className="mt-6">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center px-6 py-4 text-gray-300 hover:bg-dark-bg hover:text-neon-blue transition-all ${
              location.pathname === item.path
                ? 'bg-dark-bg text-neon-blue border-r-4 border-neon-blue'
                : ''
            }`}
          >
            <span className="text-2xl mr-3">{item.icon}</span>
            <span className="font-medium">{item.name}</span>
          </Link>
        ))}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-6">
        <div className="glass-card p-4 text-center">
          <p className="text-xs text-gray-400">
            Powered by AI & ML
          </p>
          <p className="text-xs text-neon-blue mt-1">v1.0.0</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
