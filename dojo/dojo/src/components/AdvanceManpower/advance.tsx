// components/advance.tsx
import { useState, useEffect } from 'react';
import Nav from '../HomeNav/nav';
import CardProps from './CardProps/Cardprops';
import Dropdown from './Dropdown/dropdown';
import AbsenteeTrendChart from './Graphs/AbsenteeTrendChart';
import AttritionTrendChart from './Graphs/Attrition';
import BufferManpowerTrendChart from './Graphs/buffter';
import ManpowerTrendChart from './Graphs/manpower';

const Advance = () => {
    const [selectedData, setSelectedData] = useState({
        factory: '',
        shopfloor: '',
        line: '',
        station: '',
        month: '',
        department: '',
        stationId: null as number | null,
    });

    const [dynamicUrl, setDynamicUrl] = useState('');

    const handleDropdownChange = (data: any) => {
        setSelectedData(data);
    };

    // Helper function to convert month name to month name (ensure consistency)
    const formatMonthForUrl = (month: string): string => {
        if (!month) return 'January'; // Default fallback

        // If it's already in name format, return as is
        const monthNames = [
            'January', 'February', 'March', 'April',
            'May', 'June', 'July', 'August',
            'September', 'October', 'November', 'December'
        ];

        // If month is already a valid month name, return it
        if (monthNames.includes(month)) {
            return month;
        }

        // If month is in numeric format like "01", "02", etc.
        if (/^\d{1,2}$/.test(month)) {
            const monthIndex = parseInt(month, 10) - 1;
            return monthNames[monthIndex] || 'January';
        }

        // If month is in "2023-01" format, extract the month part
        if (/^\d{4}-\d{2}$/.test(month)) {
            const monthNum = parseInt(month.split('-')[1], 10);
            return monthNames[monthNum - 1] || 'January';
        }

        return month; // Return as is if no conversion needed
    };

    useEffect(() => {
        const constructUrl = () => {
            if (!selectedData.month || !selectedData.stationId || !selectedData.department) {
                console.log('No selections made, using default URL');
                // Use month name in default URL too
                return 'http://127.0.0.1:8000/get-plan-data/?month=January&station_id=1&type=ctq';
            }

            const type = selectedData.department.toLowerCase();
            const formattedMonth = formatMonthForUrl(selectedData.month);
            const url = `http://127.0.0.1:8000/get-plan-data/?month=${formattedMonth}&station_id=${selectedData.stationId}&type=${type}`;
            console.log('Constructed URL:', url); // Debug log
            console.log('Original month:', selectedData.month, 'Formatted month:', formattedMonth); // Debug log
            return url;
        };

        setDynamicUrl(constructUrl());
    }, [selectedData]);

    return (
        <>
            <Nav />
            <div className="w-full mx-auto flex flex-col px-2 sm:px-4">
                <div className="bg-black mb-4 md:mb-6">
                    <h4 className="text-2xl md:text-3xl font-bold text-white text-center py-5">
                        Advanced Manpower Planning Dashboard
                    </h4>
                </div>
            </div>
            <div>
                <Dropdown onSelectionChange={handleDropdownChange} />

                <div className="mt-6">
                    <CardProps
                        getUrl={dynamicUrl}
                        dataKeys={["ctq_l1", "ctq_l2", "ctq_l3", "ctq_l4"]}
                        disableDataKeys={true}
                        layout="row"
                        width="w-72"
                        height="h-40"
                        key={dynamicUrl}
                    />
                </div>

                <div className="mt-8">
                    <AbsenteeTrendChart
                        getUrl={dynamicUrl}
                        dataKeys={["ctq_l1", "ctq_l2", "ctq_l3", "ctq_l4"]}
                        title="Absentee Trend"
                        disableDataKeys={false}
                    />
                </div>
                <div className="mt-8">
                    < AttritionTrendChart
                        getUrl={dynamicUrl}
                        dataKeys={["ctq_l1", "ctq_l2", "ctq_l3", "ctq_l4"]}
                        title="Absentee Trend"
                        disableDataKeys={false}
                    />
                </div>
                <div className="mt-8">
                    < BufferManpowerTrendChart
                        getUrl={dynamicUrl}
                        dataKeys={["ctq_l1", "ctq_l2", "ctq_l3", "ctq_l4"]}
                        title="Buffer  Manpower Trend"
                        disableDataKeys={false}
                    />
                </div>
                  <div className="mt-8">
                    < ManpowerTrendChart
                        getUrl={dynamicUrl}
                        dataKeys={["ctq_l1", "ctq_l2", "ctq_l3", "ctq_l4"]}
                        title="Manpower Trend"
                        disableDataKeys={false}
                    />
                </div>
            </div>
        </>
    );
};

export default Advance;