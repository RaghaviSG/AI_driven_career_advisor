import React, { useState, useEffect } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { getSampleData, analyzeData } from '../services/api';
import MetricsCard from '../components/MetricsCard';
import HealthIndicator from '../components/HealthIndicator';
import DataTable from '../components/DataTable';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSampleData();
  }, []);

  const loadSampleData = async () => {
    setLoading(true);
    try {
      const result = await getSampleData();
      setData(result.data);
      setStats(result.stats);
    } catch (error) {
      console.error('Error loading sample data:', error);
    } finally {
      setLoading(false);
    }
  };

  const runAnalysis = async () => {
    if (!data) return;
    setLoading(true);
    try {
      const result = await analyzeData(data, 'sample_dataset');
      setAnalysis(result);
    } catch (error) {
      console.error('Error analyzing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#ffffff',
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#9ca3af' },
        grid: { color: '#1f2937' },
      },
      y: {
        ticks: { color: '#9ca3af' },
        grid: { color: '#1f2937' },
      },
    },
  };

  const efficiencyChartData = data
    ? {
        labels: data.slice(0, 50).map((_, i) => i + 1),
        datasets: [
          {
            label: 'Efficiency (%)',
            data: data.slice(0, 50).map((d) => d.efficiency),
            borderColor: '#00d4ff',
            backgroundColor: 'rgba(0, 212, 255, 0.1)',
            tension: 0.4,
          },
        ],
      }
    : null;

  const defectChartData = data
    ? {
        labels: data.slice(0, 50).map((_, i) => i + 1),
        datasets: [
          {
            label: 'Defect Rate (%)',
            data: data.slice(0, 50).map((d) => d.defect_rate),
            backgroundColor: '#ef4444',
          },
        ],
      }
    : null;

  const featureImportanceData = analysis?.feature_importance?.efficiency
    ? {
        labels: Object.keys(analysis.feature_importance.efficiency),
        datasets: [
          {
            label: 'Feature Importance',
            data: Object.values(analysis.feature_importance.efficiency),
            backgroundColor: ['#00d4ff', '#0066ff', '#004080'],
          },
        ],
      }
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-neon-blue to-purple-500 bg-clip-text text-transparent">
            Process Optimization Dashboard
          </h1>
          <p className="text-gray-300 text-lg">
            🤖 Real-time analysis and AI-powered recommendations
          </p>
        </div>
        <button
          onClick={runAnalysis}
          disabled={loading || !data}
          className="btn-neon disabled:opacity-50 disabled:cursor-not-allowed px-8 py-4 text-lg font-bold shadow-lg hover:shadow-neon flex items-center space-x-2"
        >
          {loading ? (
            <>
              <span className="animate-spin">⚙️</span>
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <span>🚀</span>
              <span>Run AI Analysis</span>
            </>
          )}
        </button>
      </div>

      {analysis && (
        <HealthIndicator status={analysis.process_health} />
      )}

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricsCard
            title="Avg Efficiency"
            value={`${stats.efficiency_mean.toFixed(1)}%`}
            subtitle={`σ = ${stats.efficiency_std.toFixed(2)}`}
            icon="⚡"
          />
          <MetricsCard
            title="Avg Defect Rate"
            value={`${stats.defect_rate_mean.toFixed(1)}%`}
            subtitle={`σ = ${stats.defect_rate_std.toFixed(2)}`}
            icon="🔍"
          />
          <MetricsCard
            title="Avg Temperature"
            value={`${stats.temperature_mean.toFixed(0)}°C`}
            subtitle="Process temperature"
            icon="🌡️"
          />
          <MetricsCard
            title="Total Samples"
            value={stats.total_rows}
            subtitle="Data points analyzed"
            icon="📊"
          />
        </div>
      )}

      {analysis && (
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold text-white mb-4">Model Performance Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-dark-bg p-4 rounded-lg">
              <p className="text-sm text-gray-400 mb-1">R² Score</p>
              <p className="text-2xl font-bold text-neon-blue">
                {analysis.metrics.efficiency.r2.toFixed(3)}
              </p>
            </div>
            <div className="bg-dark-bg p-4 rounded-lg">
              <p className="text-sm text-gray-400 mb-1">MAE</p>
              <p className="text-2xl font-bold text-neon-blue">
                {analysis.metrics.efficiency.mae.toFixed(3)}
              </p>
            </div>
            <div className="bg-dark-bg p-4 rounded-lg">
              <p className="text-sm text-gray-400 mb-1">MSE</p>
              <p className="text-2xl font-bold text-neon-blue">
                {analysis.metrics.efficiency.mse.toFixed(3)}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {efficiencyChartData && (
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold text-white mb-4">
              Efficiency Trend
            </h2>
            <div className="h-64">
              <Line data={efficiencyChartData} options={chartOptions} />
            </div>
          </div>
        )}

        {defectChartData && (
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold text-white mb-4">
              Defect Rate Distribution
            </h2>
            <div className="h-64">
              <Bar data={defectChartData} options={chartOptions} />
            </div>
          </div>
        )}
      </div>

      {featureImportanceData && (
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold text-white mb-4">
            Feature Importance (Efficiency Model)
          </h2>
          <div className="h-64">
            <Bar data={featureImportanceData} options={chartOptions} />
          </div>
        </div>
      )}

      {data && (
        <div>
          <h2 className="text-xl font-bold text-white mb-4">Recent Data</h2>
          <DataTable data={data} maxRows={10} />
        </div>
      )}
    </div>
  );
};

export default Dashboard;
