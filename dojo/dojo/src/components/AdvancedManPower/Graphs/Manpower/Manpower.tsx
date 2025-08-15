// import React, { useEffect, useState } from 'react';
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   ResponsiveContainer,
//   Legend,
//   Cell,
// } from 'recharts';

// interface PlanData {
//   ctq_l1?: number;
//   ctq_l2?: number;
//   ctq_l3?: number;
//   ctq_l4?: number;
//   ctq_plan_total?: number;
//   ctq_actual_total?: number;
//   pdi_l1?: number;
//   pdi_l2?: number;
//   pdi_l3?: number;
//   pdi_l4?: number;
//   pdi_plan_total?: number;
//   pdi_actual_total?: number;
// }

// interface ChartData {
//   name: string;
//   planned: number;
//   actual: number;
// }

// interface Props {
//   factoryId: number | null;
//   departmentId: string;
//   selectedStation: number | null;
//   selectedMonth: string;
// }

// const ManpowerTrendChart: React.FC<Props> = ({ 
//   factoryId, 
//   departmentId,
//   selectedStation,
//   selectedMonth 
// }) => {
//   const [planData, setPlanData] = useState<PlanData | null>(null);
//   const [chartData, setChartData] = useState<ChartData[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [containerWidth, setContainerWidth] = useState<number>(560);

//   useEffect(() => {
//     const handleResize = () => {
//       const container = document.getElementById('plan-data-chart-container');
//       if (container) {
//         setContainerWidth(container.clientWidth);
//       }
//     };

//     handleResize();
//     window.addEventListener('resize', handleResize);
//     return () => window.removeEventListener('resize', handleResize);
//   }, []);

//   useEffect(() => {
//     if (!selectedStation || !selectedMonth || !departmentId) {
//       setPlanData(null);
//       setChartData([]);
//       return;
//     }

//     const fetchPlanData = async () => {
//       setLoading(true);
//       setError(null);
      
//       try {
//         const params = new URLSearchParams({
//           month: selectedMonth,
//           station_id: selectedStation.toString(),
//           type: departmentId.toLowerCase()
//         });

//         const response = await fetch(
//           `http://127.0.0.1:8000/get-plan-data/?${params.toString()}`
//         );

//         if (!response.ok) {
//           throw new Error(`Failed to fetch plan data: ${response.status}`);
//         }
        
//         const data = await response.json();
//         setPlanData(data);
        
//         // Transform data for chart based on department
//         const transformedData = transformPlanDataForChart(data, departmentId);
//         setChartData(transformedData);
        
//       } catch (err) {
//         console.error('Error fetching plan data:', err);
//         setError(err instanceof Error ? err.message : 'Failed to fetch plan data');
//         setPlanData(null);
//         setChartData([]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchPlanData();
//   }, [selectedStation, selectedMonth, departmentId]);

//   const transformPlanDataForChart = (data: PlanData, dept: string): ChartData[] => {
//     const prefix = dept.toLowerCase();
    
//     return [
//       {
//         name: `${dept.toUpperCase()} L1`,
//         planned: data[`${prefix}_l1` as keyof PlanData] || 0,
//         actual: data[`${prefix}_l1` as keyof PlanData] || 0, // Using same value as we don't have separate actual for levels
//       },
//       {
//         name: `${dept.toUpperCase()} L2`,
//         planned: data[`${prefix}_l2` as keyof PlanData] || 0,
//         actual: data[`${prefix}_l2` as keyof PlanData] || 0,
//       },
//       {
//         name: `${dept.toUpperCase()} L3`,
//         planned: data[`${prefix}_l3` as keyof PlanData] || 0,
//         actual: data[`${prefix}_l3` as keyof PlanData] || 0,
//       },
//       {
//         name: `${dept.toUpperCase()} L4`,
//         planned: data[`${prefix}_l4` as keyof PlanData] || 0,
//         actual: data[`${prefix}_l4` as keyof PlanData] || 0,
//       },
//       {
//         name: 'Plan Total',
//         planned: data[`${prefix}_plan_total` as keyof PlanData] || 0,
//         actual: data[`${prefix}_plan_total` as keyof PlanData] || 0,
//       },
//       {
//         name: 'Actual Total',
//         planned: data[`${prefix}_actual_total` as keyof PlanData] || 0,
//         actual: data[`${prefix}_actual_total` as keyof PlanData] || 0,
//       },
//     ].filter(item => item.planned > 0 || item.actual > 0); // Only show items with data
//   };

//   const formatXAxisLabel = (value: string) => {
//     if (containerWidth < 400) {
//       // Abbreviate labels on small screens
//       return value.replace('Plan Total', 'P.Total')
//                  .replace('Actual Total', 'A.Total')
//                  .replace(/CTQ|PDI/, '');
//     }
//     return value;
//   };

//   const CustomTooltip = ({ active, payload, label }: any) => {
//     if (active && payload && payload.length) {
//       return (
//         <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-lg">
//           <p className="font-medium text-gray-800">{label}</p>
//           {payload.map((entry: any, index: number) => (
//             <p key={index} style={{ color: entry.color }} className="text-sm">
//               {`${entry.dataKey === 'planned' ? 'Planned' : 'Actual'}: ${entry.value}`}
//             </p>
//           ))}
//         </div>
//       );
//     }
//     return null;
//   };

//   const CustomLegend = () => (
//     <div className="flex justify-center gap-6 text-sm text-gray-600 mt-3">
//       <span className="inline-flex items-center gap-2">
//         <div className="w-3 h-3 rounded bg-[#8884d8]" />
//         Planned Values
//       </span>
//       <span className="inline-flex items-center gap-2">
//         <div className="w-3 h-3 rounded bg-[#82ca9d]" />
//         Actual Values
//       </span>
//     </div>
//   );

//   const labelFontSize = containerWidth < 500 ? 10 : 12;
//   const tickFontSize = containerWidth < 500 ? 9 : 11;

//   if (loading) {
//     return (
//       <div className="w-full h-[350px] bg-white rounded-lg shadow-lg p-4 flex items-center justify-center">
//         <div className="text-gray-500">Loading plan data...</div>
//       </div>
//     );
//   }

//   if (!selectedStation || !selectedMonth || !departmentId) {
//     return (
//       <div className="w-full h-[350px] bg-white rounded-lg shadow-lg p-4 flex items-center justify-center text-gray-500">
//         <div className="text-center">
//           <div className="text-lg font-medium mb-2">Plan vs Actual Data</div>
//           <div>Please select Factory, Station, Department, and Month to view plan data</div>
//         </div>
//       </div>
//     );
//   }

//   if (error || !planData) {
//     return (
//       <div className="w-full h-[350px] bg-white rounded-lg shadow-lg p-4 flex items-center justify-center">
//         <div className="text-center text-red-500">
//           <div className="text-lg font-medium mb-2">Error Loading Data</div>
//           <div className="text-sm">{error || 'No data available'}</div>
//         </div>
//       </div>
//     );
//   }

//   if (chartData.length === 0) {
//     return (
//       <div className="w-full h-[350px] bg-white rounded-lg shadow-lg p-4 flex items-center justify-center">
//         <div className="text-center text-gray-500">
//           <div className="text-lg font-medium mb-2">No Data Available</div>
//           <div className="text-sm">No plan data found for the selected criteria</div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div 
//       id="plan-data-chart-container"
//       className="relative w-full h-[350px] bg-white rounded-lg shadow-lg p-4"
//       style={{ minWidth: '300px' }}
//     >
//       <div className="text-center mb-4">
//         <h2 className="text-lg font-semibold text-gray-700">
//           {departmentId.toUpperCase()} Plan vs Actual
//         </h2>
//         <div className="text-sm text-gray-500">
//           {selectedMonth} - Station {selectedStation}
//         </div>
//       </div>
      
//       <ResponsiveContainer width="100%" height="80%">
//         <BarChart
//           data={chartData}
//           margin={{ 
//             top: 20, 
//             right: containerWidth < 500 ? 5 : 15, 
//             left: containerWidth < 500 ? 5 : 15, 
//             bottom: 25 
//           }}
//         >
//           <XAxis
//             dataKey="name"
//             tick={{ fontSize: tickFontSize, fill: '#666' }}
//             axisLine={false}
//             tickLine={false}
//             tickFormatter={formatXAxisLabel}
//             interval={0}
//             angle={containerWidth < 500 ? -45 : 0}
//             textAnchor={containerWidth < 500 ? 'end' : 'middle'}
//             height={containerWidth < 500 ? 60 : 40}
//           />
//           <YAxis
//             tick={{ fontSize: tickFontSize, fill: '#666' }}
//             axisLine={false}
//             tickLine={false}
//           />
//           <Tooltip content={<CustomTooltip />} />
//           <Legend 
//             verticalAlign="bottom" 
//             height={36} 
//             content={<CustomLegend />} 
//           />

//           <Bar 
//             dataKey="planned" 
//             fill="#8884d8" 
//             radius={[2, 2, 0, 0]}
//             name="Planned"
//           />
//           <Bar 
//             dataKey="actual" 
//             fill="#82ca9d" 
//             radius={[2, 2, 0, 0]}
//             name="Actual"
//           />
//         </BarChart>
//       </ResponsiveContainer>
//     </div>
//   );
// };

// export default ManpowerTrendChart;

import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface ChartData {
  name: string;
  planned: number;
  actual: number;
}

interface Props {
  departmentId: string;
  selectedStation: number | null;
  selectedMonth: string;
}

// Combined mock data showing totals for both CTQ and PDI
const MOCK_DATA: ChartData[] = [
  { name: 'CTQ L1', planned: 15, actual: 14 },
  { name: 'CTQ L2', planned: 20, actual: 18 },
  { name: 'CTQ L3', planned: 18, actual: 16 },
  { name: 'CTQ L4', planned: 12, actual: 10 },
  { name: 'PDI L1', planned: 10, actual: 9 },
  { name: 'PDI L2', planned: 15, actual: 14 },
  { name: 'PDI L3', planned: 12, actual: 11 },
  { name: 'PDI L4', planned: 8, actual: 8 },
  { name: 'CTQ Total', planned: 65, actual: 58 },
  { name: 'PDI Total', planned: 45, actual: 42 },
  { name: 'Grand Total', planned: 110, actual: 100 }
];

const ManpowerTrendChart: React.FC<Props> = () => {  // Removed unused props
  const [containerWidth, setContainerWidth] = useState<number>(560);

  useEffect(() => {
    const handleResize = () => {
      const container = document.getElementById('plan-data-chart-container');
      if (container) {
        setContainerWidth(container.clientWidth);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const formatXAxisLabel = (value: string) => {
    if (containerWidth < 400) {
      return value.replace('Grand Total', 'G.Total')
                 .replace('CTQ Total', 'C.Total')
                 .replace('PDI Total', 'P.Total');
    }
    return value;
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-lg">
          <p className="font-medium text-gray-800">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {`${entry.dataKey === 'planned' ? 'Planned' : 'Actual'}: ${entry.value}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const CustomLegend = () => (
    <div className="flex justify-center gap-6 text-sm text-gray-600 mt-3">
      <span className="inline-flex items-center gap-2">
        <div className="w-3 h-3 rounded bg-[#8884d8]" />
        Planned Values
      </span>
      <span className="inline-flex items-center gap-2">
        <div className="w-3 h-3 rounded bg-[#82ca9d]" />
        Actual Values
      </span>
    </div>
  );

  const tickFontSize = containerWidth < 500 ? 9 : 11;

  return (
    <div 
      id="plan-data-chart-container"
      className="relative w-full h-[350px] bg-white rounded-lg shadow-lg p-4"
      style={{ minWidth: '300px' }}
    >
      <div className="text-center mb-4">
        <h2 className="text-lg font-semibold text-gray-700">
          Manpower Plan vs Actual (All Departments)
        </h2>
        <div className="text-sm text-gray-500">
          Combined CTQ and PDI Data
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height="80%">
        <BarChart
          data={MOCK_DATA}
          margin={{ 
            top: 20, 
            right: containerWidth < 500 ? 5 : 15, 
            left: containerWidth < 500 ? 5 : 15, 
            bottom: 25 
          }}
        >
          <XAxis
            dataKey="name"
            tick={{ fontSize: tickFontSize, fill: '#666' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={formatXAxisLabel}
            interval={0}
            angle={containerWidth < 500 ? -45 : 0}
            textAnchor={containerWidth < 500 ? 'end' : 'middle'}
            height={containerWidth < 500 ? 60 : 40}
          />
          <YAxis
            tick={{ fontSize: tickFontSize, fill: '#666' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            content={<CustomLegend />} 
          />

          <Bar 
            dataKey="planned" 
            fill="#8884d8" 
            radius={[2, 2, 0, 0]}
            name="Planned"
          />
          <Bar 
            dataKey="actual" 
            fill="#82ca9d" 
            radius={[2, 2, 0, 0]}
            name="Actual"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ManpowerTrendChart;