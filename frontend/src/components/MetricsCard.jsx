import React from 'react';

const MetricsCard = ({ title, value, subtitle, icon }) => {
  return (
    <div className="glass-card p-6 hover:shadow-neon transition-all">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-gray-400">{title}</h3>
        {icon && <span className="text-2xl">{icon}</span>}
      </div>
      <p className="text-3xl font-bold text-white mb-1">{value}</p>
      {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
    </div>
  );
};

export default MetricsCard;
