import React, { useState } from 'react';
import { predict, getRecommendations } from '../services/api';

const Optimize = () => {
  const [params, setParams] = useState({
    production_speed: 100,
    temperature: 200,
    pressure: 40,
  });
  const [prediction, setPrediction] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleParamChange = (param, value) => {
    setParams({ ...params, [param]: parseFloat(value) });
  };

  const runPrediction = async () => {
    setLoading(true);
    try {
      const result = await predict(params);
      setPrediction(result.prediction);
    } catch (error) {
      console.error('Error predicting:', error);
    } finally {
      setLoading(false);
    }
  };

  const getOptimizationRecommendations = async () => {
    setLoading(true);
    try {
      const result = await getRecommendations(params);
      setRecommendations(result.recommendations);
    } catch (error) {
      console.error('Error getting recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-neon-blue to-purple-500 bg-clip-text text-transparent">
            Optimization Simulator
          </h1>
          <p className="text-gray-300 text-lg">
            🎯 Adjust parameters and get AI-powered optimization recommendations
          </p>
        </div>
      </div>

      <div className="glass-card p-8">
        <h2 className="text-xl font-bold text-white mb-6">
          Interactive Simulation Panel
        </h2>

        <div className="space-y-6">
          <div>
            <label className="block text-gray-300 mb-2 font-medium">
              Production Speed (units/hr)
            </label>
            <input
              type="range"
              min="50"
              max="150"
              value={params.production_speed}
              onChange={(e) =>
                handleParamChange('production_speed', e.target.value)
              }
              className="w-full h-2 bg-dark-bg rounded-lg appearance-none cursor-pointer accent-neon-blue"
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-gray-400 text-sm">50</span>
              <span className="text-neon-blue text-lg font-bold">
                {params.production_speed.toFixed(1)}
              </span>
              <span className="text-gray-400 text-sm">150</span>
            </div>
          </div>

          <div>
            <label className="block text-gray-300 mb-2 font-medium">
              Temperature (°C)
            </label>
            <input
              type="range"
              min="150"
              max="250"
              value={params.temperature}
              onChange={(e) => handleParamChange('temperature', e.target.value)}
              className="w-full h-2 bg-dark-bg rounded-lg appearance-none cursor-pointer accent-neon-blue"
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-gray-400 text-sm">150°C</span>
              <span className="text-neon-blue text-lg font-bold">
                {params.temperature.toFixed(1)}°C
              </span>
              <span className="text-gray-400 text-sm">250°C</span>
            </div>
          </div>

          <div>
            <label className="block text-gray-300 mb-2 font-medium">
              Pressure (bar)
            </label>
            <input
              type="range"
              min="20"
              max="60"
              value={params.pressure}
              onChange={(e) => handleParamChange('pressure', e.target.value)}
              className="w-full h-2 bg-dark-bg rounded-lg appearance-none cursor-pointer accent-neon-blue"
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-gray-400 text-sm">20</span>
              <span className="text-neon-blue text-lg font-bold">
                {params.pressure.toFixed(1)} bar
              </span>
              <span className="text-gray-400 text-sm">60</span>
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={runPrediction}
              disabled={loading}
              className="btn-neon flex-1 disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Predict Outcome'}
            </button>
            <button
              onClick={getOptimizationRecommendations}
              disabled={loading}
              className="btn-neon flex-1 disabled:opacity-50"
            >
              Get Recommendations
            </button>
          </div>
        </div>
      </div>

      {prediction && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4">
              Predicted Efficiency
            </h3>
            <div className="text-center">
              <p className="text-5xl font-bold text-neon-blue mb-2">
                {prediction.efficiency.toFixed(1)}%
              </p>
              <p className="text-gray-400 text-sm">Expected efficiency</p>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4">
              Predicted Defect Rate
            </h3>
            <div className="text-center">
              <p className="text-5xl font-bold text-red-400 mb-2">
                {prediction.defect_rate.toFixed(1)}%
              </p>
              <p className="text-gray-400 text-sm">Expected defect rate</p>
            </div>
          </div>
        </div>
      )}

      {recommendations && recommendations.length > 0 && (
        <div className="glass-card p-8">
          <h2 className="text-xl font-bold text-white mb-6">
            AI-Powered Recommendations
          </h2>
          <div className="space-y-4">
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="bg-dark-bg p-6 rounded-lg border border-neon-blue/30 hover:border-neon-blue transition-all"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-bold text-white capitalize">
                    {rec.parameter.replace('_', ' ')}
                  </h3>
                  <span className="bg-neon-blue/20 text-neon-blue px-3 py-1 rounded-full text-sm font-bold">
                    +{rec.expected_improvement.toFixed(1)}%
                  </span>
                </div>
                <p className="text-gray-300 mb-3">{rec.description}</p>
                <div className="flex space-x-4 text-sm">
                  <div>
                    <span className="text-gray-500">Current: </span>
                    <span className="text-white font-medium">
                      {rec.current_value.toFixed(1)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">→</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Recommended: </span>
                    <span className="text-neon-blue font-medium">
                      {rec.recommended_value.toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Optimize;