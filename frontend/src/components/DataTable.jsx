import React from 'react';

const DataTable = ({ data, maxRows = 10 }) => {
  if (!data || data.length === 0) {
    return (
      <div className="glass-card p-6 text-center text-gray-400">
        No data available
      </div>
    );
  }

  const columns = Object.keys(data[0]);
  const displayData = data.slice(0, maxRows);

  return (
    <div className="glass-card p-6 overflow-hidden">
      <div className="overflow-x-auto max-h-96">
        <table className="min-w-full">
          <thead className="sticky top-0 bg-dark-card">
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  className="px-4 py-3 text-left text-xs font-medium text-neon-blue uppercase tracking-wider border-b border-dark-border"
                >
                  {col.replace('_', ' ')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-border">
            {displayData.map((row, idx) => (
              <tr key={idx} className="hover:bg-dark-bg transition-colors">
                {columns.map((col) => (
                  <td
                    key={col}
                    className="px-4 py-3 whitespace-nowrap text-sm text-gray-300"
                  >
                    {typeof row[col] === 'number'
                      ? row[col].toFixed(2)
                      : row[col]?.toString().substring(0, 20)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length > maxRows && (
        <p className="text-xs text-gray-500 mt-4 text-center">
          Showing {maxRows} of {data.length} rows
        </p>
      )}
    </div>
  );
};

export default DataTable;
