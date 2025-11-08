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
      const report = await exportReport(analysisId);
      const csvContent = generateCSV(report);
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analysis_report_${analysisId}.csv`;
      a.click();
    } catch (error) {
      console.error('Error exporting report:', error);
    }
  };

  const generateCSV = (report) => {
    const summary = report.analysis_summary;
    const recs = report.recommendations;

    let csv = 'Analysis Report\n\n';
    csv += `ID,${summary.id}\n`;
    csv += `Timestamp,${summary.timestamp}\n`;
    csv += `Dataset,${summary.dataset}\n`;
    csv += `Model,${summary.model}\n`;
    csv += `R² Score,${summary.r2_score}\n`;
    csv += `MAE,${summary.mae}\n`;
    csv += `MSE,${summary.mse}\n\n`;
    csv += 'Recommendations\n';
    csv += 'Parameter,Current Value,Recommended Value,Expected Improvement,Description\n';
    recs.forEach((rec) => {
      csv += `${rec.parameter},${rec.current_value},${rec.recommended_value},${rec.expected_improvement},"${rec.description}"\n`;
    });

    return csv;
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
          <div className="text-4xl mb-4">⏳</div>
          <p className="text-gray-400">Loading history...</p>
        </div>
      ) : history.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <div className="text-4xl mb-4">📭</div>
          <p className="text-gray-400">No analysis history yet</p>
          <p className="text-gray-500 text-sm mt-2">
            Run an analysis from the Dashboard to see it here
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item) => (
            <div
              key={item.id}
              className="glass-card p-6 hover:shadow-neon transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-bold text-white">
                      Analysis #{item.id}
                    </h3>
                    <span className="bg-dark-bg px-3 py-1 rounded-full text-xs text-gray-400">
                      {item.dataset_name}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400 mb-4">
                    {new Date(item.timestamp).toLocaleString()}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <div className="bg-dark-bg p-3 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">R² Score</p>
                      <p className="text-lg font-bold text-neon-blue">
                        {item.r2_score.toFixed(3)}
                      </p>
                    </div>
                    <div className="bg-dark-bg p-3 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">MAE</p>
                      <p className="text-lg font-bold text-neon-blue">
                        {item.mae.toFixed(3)}
                      </p>
                    </div>
                    <div className="bg-dark-bg p-3 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">MSE</p>
                      <p className="text-lg font-bold text-neon-blue">
                        {item.mse.toFixed(3)}
                      </p>
                    </div>
                    <div className="bg-dark-bg p-3 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">
                        Recommendations
                      </p>
                      <p className="text-lg font-bold text-neon-blue">
                        {item.recommendations_count}
                      </p>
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
                  className="ml-4 px-4 py-2 bg-dark-bg hover:bg-neon-blue/20 border border-dark-border hover:border-neon-blue rounded-lg transition-all text-sm"
                >
                  📥 Export CSV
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
