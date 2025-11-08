import React, { useState } from 'react';
import { uploadData, getSampleData } from '../services/api';
import DataTable from '../components/DataTable';

const Upload = () => {
  const [file, setFile] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage('');
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage('Please select a file first');
      return;
    }

    setLoading(true);
    try {
      const result = await uploadData(file);
      setMessage(`Success: ${result.message}`);
      setFile(null);
    } catch (error) {
      setMessage(`Error: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const loadSampleData = async () => {
    setLoading(true);
    try {
      const result = await getSampleData();
      setData(result.data);
      setMessage('Sample data loaded successfully');
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const downloadSampleCSV = () => {
    const csvContent = `production_speed,temperature,pressure,defect_rate,efficiency
100.5,200.3,40.2,5.2,85.3
95.2,195.8,38.5,6.1,82.7
110.3,210.5,42.1,4.8,88.1
88.7,185.2,35.8,7.3,79.5
105.8,205.1,41.3,5.5,86.2`;

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_template.csv';
    a.click();
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-neon-blue to-purple-500 bg-clip-text text-transparent">
            Upload Data
          </h1>
          <p className="text-gray-300 text-lg">
            📂 Upload your process data or use sample data to get started
          </p>
        </div>
      </div>
      </div>

      <div className="glass-card p-8">
        <h2 className="text-xl font-bold text-white mb-4">
          Upload CSV File
        </h2>
        <p className="text-gray-400 mb-4">
          Your CSV must contain the following columns: production_speed,
          temperature, pressure, defect_rate, efficiency
        </p>

        <div className="space-y-4">
          <div className="border-2 border-dashed border-dark-border rounded-lg p-8 text-center hover:border-neon-blue transition-colors">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer"
            >
              <div className="text-4xl mb-2">📁</div>
              <p className="text-gray-400 mb-2">
                {file ? file.name : 'Click to select CSV file'}
              </p>
              <p className="text-xs text-gray-500">
                Supported format: CSV
              </p>
            </label>
          </div>

          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="btn-neon w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Uploading...' : 'Upload Data'}
          </button>

          {message && (
            <div
              className={`p-4 rounded-lg ${
                message.startsWith('Success')
                  ? 'bg-green-900/30 text-green-400'
                  : 'bg-red-900/30 text-red-400'
              }`}
            >
              {message}
            </div>
          )}
        </div>
      </div>

      <div className="glass-card p-8">
        <h2 className="text-xl font-bold text-white mb-4">
          Quick Start Options
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={loadSampleData}
            disabled={loading}
            className="bg-dark-bg hover:bg-neon-blue/10 border border-dark-border hover:border-neon-blue text-white p-6 rounded-lg transition-all disabled:opacity-50"
          >
            <div className="text-3xl mb-2">🎲</div>
            <h3 className="font-bold mb-1">Load Sample Data</h3>
            <p className="text-sm text-gray-400">
              Use synthetic process data for testing
            </p>
          </button>

          <button
            onClick={downloadSampleCSV}
            className="bg-dark-bg hover:bg-neon-blue/10 border border-dark-border hover:border-neon-blue text-white p-6 rounded-lg transition-all"
          >
            <div className="text-3xl mb-2">📥</div>
            <h3 className="font-bold mb-1">Download Template</h3>
            <p className="text-sm text-gray-400">
              Get a CSV template with correct format
            </p>
          </button>
        </div>
      </div>

      {data && (
        <div>
          <h2 className="text-xl font-bold text-white mb-4">
            Loaded Data Preview
          </h2>
          <DataTable data={data} maxRows={15} />
        </div>
      )}
    </div>
  );
};

export default Upload;