import React from 'react';

const HealthIndicator = ({ status }) => {
  const statusConfig = {
    optimal: {
      color: 'optimal',
      text: 'Optimal',
      emoji: '🟢',
      description: 'Process running at peak performance',
    },
    acceptable: {
      color: 'acceptable',
      text: 'Acceptable',
      emoji: '🟡',
      description: 'Process is stable but has room for improvement',
    },
    critical: {
      color: 'critical',
      text: 'Critical',
      emoji: '🔴',
      description: 'Process requires immediate attention',
    },
  };

  const config = statusConfig[status] || statusConfig.acceptable;

  return (
    <div className="glass-card p-6">
      <h3 className="text-lg font-semibold mb-4 text-gray-200">
        Process Health Status
      </h3>
      <div className="flex items-center space-x-4">
        <div className={`health-indicator ${config.color}`}></div>
        <div>
          <p className="text-xl font-bold text-white">{config.text}</p>
          <p className="text-sm text-gray-400">{config.description}</p>
        </div>
      </div>
    </div>
  );
};

export default HealthIndicator;
