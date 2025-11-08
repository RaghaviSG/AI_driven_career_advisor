import React, { useState, useEffect } from 'react';
import { getHistory, exportReport } from '../services/api';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const result = await getHistory();
      setHistory(result.history);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (analysisId) => {
    try {
      const response = await fetch(`/api/export-report/${analysisId}`);
      if (!response.ok) throw new Error('Failed to download report');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `optimization_report_${analysisId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting report:', error);
      alert('Failed to download PDF report. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Analysis History
          </h1>
          <p className="text-gray-400">
            View past analyses and download reports
          </p>
        </div>
        <button
          onClick={loadHistory}
          className="btn-neon"
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {loading && history.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <div className="animate-spin text-5xl mb-4">⚙️</div>
          <p className="text-gray-300 text-lg font-medium">Loading analysis history...</p>
          <p className="text-gray-500 text-sm mt-2">Please wait</p>
        </div>
      ) : history.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <div className="text-6xl mb-4 opacity-50">📊</div>
          <p className="text-gray-300 text-xl font-medium mb-2">No analysis history yet</p>
          <p className="text-gray-500 text-sm">
            Run an analysis from the Dashboard to see it here
          </p>
          <a href="/" className="inline-block mt-6 px-6 py-3 bg-neon-blue/20 border border-neon-blue rounded-lg hover:bg-neon-blue/30 transition-all text-neon-blue font-medium">
            Go to Dashboard
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item, index) => (
            <div
              key={item.id}
              className="glass-card p-6 hover:shadow-neon transition-all hover:scale-[1.01] duration-300"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="bg-neon-blue/20 text-neon-blue px-3 py-1 rounded-lg font-bold text-sm">
                      #{item.id}
                    </div>
                    <h3 className="text-xl font-bold text-white">
                      {item.dataset_name}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      item.r2_score >= 0.85 
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                        : item.r2_score >= 0.7 
                        ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' 
                        : 'bg-red-500/20 text-red-400 border border-red-500/30'
                    }`}>
                      {item.r2_score >= 0.85 ? '✓ Optimal' : item.r2_score >= 0.7 ? '⚠ Acceptable' : '⚠ Critical'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 mb-4">
                    <p className="text-sm text-gray-400 flex items-center">
                      <span className="mr-2">📅</span>
                      {new Date(item.timestamp).toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-400 flex items-center">
                      <span className="mr-2">🤖</span>
                      {item.model_type}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <div className="bg-gradient-to-br from-neon-blue/10 to-neon-blue/5 p-4 rounded-lg border border-neon-blue/20 hover:border-neon-blue/40 transition-all">
                      <p className="text-xs text-gray-400 mb-1 font-medium">R² Score</p>
                      <p className="text-2xl font-bold text-neon-blue">
                        {item.r2_score.toFixed(3)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {(item.r2_score * 100).toFixed(1)}% accuracy
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 p-4 rounded-lg border border-purple-500/20 hover:border-purple-500/40 transition-all">
                      <p className="text-xs text-gray-400 mb-1 font-medium">MAE</p>
                      <p className="text-2xl font-bold text-purple-400">
                        {item.mae.toFixed(3)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Mean absolute error</p>
                    </div>
                    <div className="bg-gradient-to-br from-pink-500/10 to-pink-500/5 p-4 rounded-lg border border-pink-500/20 hover:border-pink-500/40 transition-all">
                      <p className="text-xs text-gray-400 mb-1 font-medium">MSE</p>
                      <p className="text-2xl font-bold text-pink-400">
                        {item.mse.toFixed(3)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Mean squared error</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-500/10 to-green-500/5 p-4 rounded-lg border border-green-500/20 hover:border-green-500/40 transition-all">
                      <p className="text-xs text-gray-400 mb-1 font-medium">
                        Recommendations
                      </p>
                      <p className="text-2xl font-bold text-green-400">
                        {item.recommendations_count}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Optimizations found</p>
                    </div>
                  </div>

                  {item.feature_importance && (
                    <div className="bg-dark-bg p-3 rounded-lg">
                      <p className="text-xs text-gray-500 mb-2">
                        Feature Importance (Efficiency)
                      </p>
                      <div className="flex space-x-4">
                        {Object.entries(item.feature_importance.efficiency || {}).map(
                          ([key, value]) => (
                            <div key={key} className="text-sm">
                              <span className="text-gray-400 capitalize">
                                {key.replace('_', ' ')}:{' '}
                              </span>
                              <span className="text-white font-medium">
                                {(value * 100).toFixed(1)}%
                              </span>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleExport(item.id)}
                  className="ml-4 px-6 py-3 bg-gradient-to-r from-neon-blue/20 to-purple-500/20 hover:from-neon-blue/30 hover:to-purple-500/30 border border-neon-blue hover:border-neon-blue/80 rounded-lg transition-all text-sm font-medium text-white shadow-lg hover:shadow-neon flex items-center space-x-2"
                >
                  <span className="text-xl">📄</span>
                  <span>Download PDF Report</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
