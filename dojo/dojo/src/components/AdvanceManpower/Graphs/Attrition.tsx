import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, LabelList, Legend } from 'recharts';

interface Props {
    getUrl: string;
    title?: string;
    dataKeys?: string[];
    disableDataKeys?: boolean;
}

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

const AttritionTrendChart: React.FC<Props> = ({
    getUrl,
    title = "Attrition Rate Trend",
    dataKeys = [],
    disableDataKeys = true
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
            const container = document.getElementById('attrition-chart-container');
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
                })).sort((a, b) => monthNames.indexOf(a.month) - monthNames.indexOf(b.month));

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

                setState(prev => ({
                    ...prev,
                    data: chartData,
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
    }, [getUrl, dataKeys, disableDataKeys]);

    const { data, loading, error, availableKeys, containerWidth, debugInfo } = state;
    const displayKeys = disableDataKeys ? availableKeys : dataKeys.filter(k => availableKeys.includes(k));
    const colors = ['#007bff', '#28a745', '#dc3545', '#ffc107', '#17a2b8', '#6c757d'];
    const fontSize = containerWidth < 500 ? 10 : 12;

    const formatValue = (value: number, key: string) =>
        `${value}${key.includes('attrition') ? '%' : ''}`;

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
        <div id="attrition-chart-container" className="relative w-full h-[350px] bg-white rounded-lg shadow-lg p-4">
            <h2 className="text-center text-lg font-semibold mb-2 text-gray-700">{title}</h2>

            <ResponsiveContainer width="100%" height="90%">
                <AreaChart data={data} margin={{ top: 20, right: containerWidth < 500 ? 5 : 10, left: 0, bottom: 5 }}>
                    <XAxis
                        dataKey="month"
                        tick={{ fontSize }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={val => containerWidth < 400 ? val.substring(0, 3) : val}
                    />
                    <YAxis
                        tick={{ fontSize }}
                        axisLine={false}
                        tickLine={false}
                        domain={['dataMin - 5', 'dataMax + 10']}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#f8f9fa',
                            border: '1px solid #dee2e6',
                            borderRadius: '4px',
                            fontSize
                        }}
                        formatter={(value: number, name: string) => [
                            formatValue(value as number, name),
                            name.replace(/_/g, ' ').replace('trend', 'Rate')
                        ]}
                    />
                    <Legend content={() => (
                        <div className="text-xs sm:text-sm text-gray-600 text-center mt-3">
                            {displayKeys.map(key => (
                                <span key={key} className="inline-flex items-center gap-1 sm:gap-2 mx-2">
                                    <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-[#007bff]" />
                                    {key.replace(/_/g, ' ').replace('trend', 'Rate')}
                                </span>
                            ))}
                        </div>
                    )} />

                    {displayKeys.map((key, i) => (
                        <Area
                            key={key}
                            type="monotone"
                            dataKey={key}
                            stroke={colors[i % colors.length]}
                            strokeWidth={2}
                            fill={`${colors[i % colors.length]}33`}
                            dot={{
                                stroke: colors[i % colors.length],
                                strokeWidth: 1,
                                fill: '#fff',
                                r: containerWidth < 500 ? 3 : 4
                            }}
                            activeDot={{
                                r: containerWidth < 500 ? 5 : 6,
                                strokeWidth: 2
                            }}
                        >
                            {containerWidth > 500 && (
                                <LabelList
                                    dataKey={key}
                                    position="top"
                                    fontSize={fontSize}
                                    fill="#333"
                                    offset={5}
                                    formatter={(value: number) => formatValue(value, key)}
                                />
                            )}
                        </Area>
                    ))}
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

export default AttritionTrendChart;