import React, { useState, useEffect } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LabelList,
  Legend,
} from 'recharts';

interface AttritionData {
  month: string;
  attrition_rate: number;
}

interface Props {
  factoryId: number;
  departmentId: number;
  selectedStation: number;
  selectedMonth: string;
}

const mockAttritionData: AttritionData[] = [
  { month: 'Jan 2024', attrition_rate: 12.5 },
  { month: 'Feb 2024', attrition_rate: 14.2 },
  { month: 'Mar 2024', attrition_rate: 11.8 },
  { month: 'Apr 2024', attrition_rate: 13.5 },
  { month: 'May 2024', attrition_rate: 15.1 },
  { month: 'Jun 2024', attrition_rate: 10.9 }
];

const AttritionTrendChart: React.FC<Props> = ({ 
  }) => {
  const [containerWidth, setContainerWidth] = useState(560);

  useEffect(() => {
    const handleResize = () => {
      const container = document.getElementById('attrition-chart-container');
      if (container) {
        setContainerWidth(container.clientWidth);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const formatMonth = (value: string) => {
    if (containerWidth < 400) {
      return value.split(' ')[0].substring(0, 3);
    }
    return value.split(' ')[0];
  };

  const CustomLegend = () => (
    <div className="text-sm text-gray-600 text-center mt-3">
      <span className="inline-flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-[#007bff]" />
        Attrition Rate
      </span>
    </div>
  );

  const labelFontSize = containerWidth < 500 ? 10 : 12;
  const tickFontSize = containerWidth < 500 ? 10 : 12;

  return (
    <div 
      id="attrition-chart-container"
      className="relative w-full h-[350px] bg-white rounded-lg shadow-lg p-4"
      style={{ minWidth: '300px' }}
    >
      <h2 className="text-center text-lg font-semibold mb-2 text-gray-700">
        Attrition Rate Trend
      </h2>
      <ResponsiveContainer width="100%" height="90%">
        <AreaChart
          data={mockAttritionData}
          margin={{ 
            top: 20, 
            right: containerWidth < 500 ? 5 : 10, 
            left: 0, 
            bottom: 0 
          }}
        >
          <XAxis
            dataKey="month"
            tick={{ fontSize: tickFontSize }}
            axisLine={false}
            tickLine={false}
            tickFormatter={formatMonth}
          />
          <YAxis
            tick={false}
            axisLine={false}
            tickLine={false}
            domain={['dataMin - 5', 'dataMax + 10']}
          />
          <Tooltip
            formatter={(value: number) => [`${value}%`, 'Attrition Rate']}
            contentStyle={{
              backgroundColor: '#f8f9fa',
              border: '1px solid #dee2e6',
              borderRadius: '4px',
              fontSize: labelFontSize,
            }}
          />
          <Legend verticalAlign="bottom" height={36} content={<CustomLegend />} />

          <Area
            type="monotone"
            dataKey="attrition_rate"
            stroke="#007bff"
            strokeWidth={2}
            fill="rgba(0, 123, 255, 0.4)"
            dot={{ 
              stroke: '#007bff', 
              strokeWidth: 2, 
              fill: '#fff', 
              r: containerWidth < 500 ? 3 : 4 
            }}
            activeDot={{ r: containerWidth < 500 ? 4 : 6, stroke: '#007bff', strokeWidth: 2 }}
          >
            <LabelList
              dataKey="attrition_rate"
              position="top"
              fontSize={labelFontSize}
              fill="#333"
              offset={5}
              formatter={(value: number) => value ? `${value}%` : ''}
            />
          </Area>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AttritionTrendChart;