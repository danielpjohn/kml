import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts';

interface Props {
  getUrl: string;
  title?: string;
  dataKeys?: string[];
  disableDataKeys?: boolean;
  department?: string;
  selectedMonth?: string;
}

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                   'July', 'August', 'September', 'October', 'November', 'December'];

const ManpowerTrendChart: React.FC<Props> = ({ 
  getUrl, 
  title = "Manpower Trend",
  dataKeys = [],
  disableDataKeys = true,
  department = "CTQ",
  selectedMonth = "Current"
}) => {
  const [state, setState] = useState({
    data: [] as any[],
    loading: true,
    error: null as string | null,
    availableKeys: [] as string[],
    containerWidth: 560,
    debugInfo: null as any
  });

  useEffect(() => {
    const handleResize = () => {
      const container = document.getElementById('manpower-chart-container');
      container && setState(prev => ({ ...prev, containerWidth: container.clientWidth }));
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));
        const res = await axios.get(getUrl);
        
        let chartData = Array.isArray(res.data) ? res.data : [];
        if (!chartData.length && res.data?.data) chartData = Array.isArray(res.data.data) ? res.data.data : [];
        if (!chartData.length && res.data) chartData = [res.data];

        // Format and sort data
        chartData = chartData.map(item => ({
          ...item,
          month: /^\d{1,2}$/.test(item.month) ? monthNames[parseInt(item.month) - 1] : 
                /^\d{4}-\d{2}$/.test(item.month) ? monthNames[parseInt(item.month.split('-')[1]) - 1] : 
                item.month || 'Current'
        }));

        const availableKeys = chartData.length ? 
          Object.keys(chartData[0]).filter(k => k !== 'month' && typeof chartData[0][k] === 'number') : [];

        // Filter data if needed
        if (!disableDataKeys && dataKeys.length) {
          chartData = chartData.map(item => {
            const filtered: any = { month: item.month };
            dataKeys.forEach(key => item[key] && (filtered[key] = item[key]));
            return filtered;
          });
        }

        // Transform data for bar chart
        const transformedData = dataKeys.map(key => ({
          name: key.toUpperCase().replace('_', ' '),
          value: chartData[0]?.[key] || 0,
          color: getColorForKey(key)
        }));

        setState(prev => ({
          ...prev,
          data: transformedData,
          availableKeys,
          debugInfo: {
            status: res.status,
            rawData: res.data,
            dataType: typeof res.data,
            isArray: Array.isArray(res.data)
          }
        }));
      } catch (err) {
        setState(prev => ({
          ...prev,
          error: `Failed to load data from ${getUrl}. Error: ${err instanceof Error ? err.message : String(err)}`
        }));
      } finally {
        setState(prev => ({ ...prev, loading: false }));
      }
    };

    getUrl && fetchData();
  }, [getUrl, dataKeys, disableDataKeys, department]);

  const { data, loading, error, containerWidth, debugInfo } = state;
  const fontSize = containerWidth < 500 ? 10 : 12;

  const getColorForKey = (key: string) => {
    const colorMap: Record<string, string> = {
      'l1': '#8884d8',
      'l2': '#82ca9d', 
      'l3': '#ffc658',
      'l4': '#ff7300',
      'plan_total': '#10b981',
      'actual_total': '#ef4444'
    };
    
    for (const [k, color] of Object.entries(colorMap)) {
      if (key.toLowerCase().includes(k)) {
        return color;
      }
    }
    return '#8884d8';
  };

  if (loading) return (
    <div className="w-full h-[350px] flex items-center justify-center bg-white rounded-lg shadow-lg p-4">
      <div className="text-gray-500">Loading chart data...</div>
    </div>
  );

  if (error) return (
    <div className="w-full h-[350px] flex flex-col items-center justify-center bg-white rounded-lg shadow-lg p-4">
      <div className="text-red-500 font-medium mb-2">{error}</div>
      <div className="text-xs text-gray-500">URL: {getUrl}</div>
    </div>
  );

  if (!data.length) return (
    <div className="w-full h-[500px] flex flex-col items-center justify-start bg-white rounded-lg shadow-lg p-4">
      <div className="text-gray-500 mb-4">No data available</div>
      {debugInfo && (
        <div className="w-full bg-gray-50 p-4 rounded-lg text-xs">
          <pre className="bg-white p-2 rounded border overflow-auto max-h-32">
            {JSON.stringify(debugInfo, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );

  return (
    <div id="manpower-chart-container" className="relative w-full h-[350px] bg-white rounded-lg shadow-lg p-4">
      <h2 className="text-center text-lg font-semibold mb-2 text-gray-700">
        {title} - {selectedMonth}
      </h2>
      
      <ResponsiveContainer width="100%" height="90%">
        <BarChart
          data={data}
          margin={{ 
            top: 20, 
            right: containerWidth < 500 ? 5 : 30, 
            left: 0, 
            bottom: containerWidth < 500 ? 30 : 60 
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="name"
            stroke="#666"
            fontSize={fontSize}
            angle={containerWidth < 500 ? -45 : 0}
            textAnchor={containerWidth < 500 ? "end" : "middle"}
            height={containerWidth < 500 ? 60 : 40}
          />
          <YAxis stroke="#666" fontSize={fontSize} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#f8f9fa',
              border: '1px solid #dee2e6',
              borderRadius: '4px',
              fontSize
            }}
          />
          {data.map((entry, index) => (
            <Bar 
              key={`bar-${index}`}
              dataKey="value"
              name={entry.name}
              fill={entry.color}
              radius={[4, 4, 0, 0]}
            >
              {containerWidth > 500 && (
                <LabelList 
                  dataKey="value" 
                  position="top" 
                  fontSize={fontSize}
                  fill="#333"
                />
              )}
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
      
      <div className="mt-4 flex flex-wrap gap-4 justify-center text-xs sm:text-sm">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-1 sm:gap-2">
            <div 
              className="w-2 h-2 sm:w-3 sm:h-3 rounded"
              style={{ backgroundColor: item.color }}
            ></div>
            <span className="text-gray-600">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManpowerTrendChart