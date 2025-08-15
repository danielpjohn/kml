import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface FactoryStructure {
  id: number;
  factory_name: string;
  shop_floors: {
    id: number;
    shopfloor_name: string;
    lines: {
      id: number;
      line_name: string;
      stations: {
        id: number;
        station_name: string;
      }[];
    }[];
  }[];
}

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const departments = ['CTQ', 'PDI'];

interface DropdownProps {
  onSelectionChange: (data: any) => void;
}

const Dropdown: React.FC<DropdownProps> = ({ onSelectionChange }) => {
  const [data, setData] = useState<FactoryStructure[]>([]);
  const [selected, setSelected] = useState({
    factory: '',
    shopfloor: '',
    line: '',
    station: '',
    month: '',
    department: '',
  });

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/factory-structures/')
      .then((res) => setData(res.data))
      .catch((err) => console.error('Failed to fetch structures:', err));
  }, []);

  const handleChange = (field: keyof typeof selected, value: string) => {
    const newSelected = {
      ...selected,
      [field]: value,
      ...(field === 'factory' && { shopfloor: '', line: '', station: '' }),
      ...(field === 'shopfloor' && { line: '', station: '' }),
      ...(field === 'line' && { station: '' }),
    };
    
    setSelected(newSelected);

    // Find the station ID
    let stationId = null;
    if (newSelected.station) {
      const factory = data.find(f => f.factory_name === newSelected.factory);
      const shopfloor = factory?.shop_floors.find(s => s.shopfloor_name === newSelected.shopfloor);
      const line = shopfloor?.lines.find(l => l.line_name === newSelected.line);
      const station = line?.stations.find(s => s.station_name === newSelected.station);
      stationId = station?.id || null;
    }

    // Debug log
    console.log('Dropdown selection changed:', {
      field,
      value,
      newSelected,
      stationId
    });

    // Pass the updated data to parent component
    onSelectionChange({
      ...newSelected,
      stationId: stationId
    });
  };

  const selectedFactory = data.find(f => f.factory_name === selected.factory);
  const selectedShop = selectedFactory?.shop_floors.find(s => s.shopfloor_name === selected.shopfloor);
  const selectedLine = selectedShop?.lines.find(l => l.line_name === selected.line);

  const renderDropdown = (
    label: string,
    options: string[],
    value: string,
    field: keyof typeof selected
  ) => (
    <div className="w-full sm:w-1/2 md:w-1/6 px-2 mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <select
        value={value}
        onChange={e => handleChange(field, e.target.value)}
        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
      >
        <option value="">Select {label}</option>
        {options.map(opt => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="p-4">
      <div className="flex flex-wrap -mx-1">
        {renderDropdown('Factory', data.map(f => f.factory_name), selected.factory, 'factory')}
        {renderDropdown('Shop Floor', selectedFactory?.shop_floors.map(s => s.shopfloor_name) || [], selected.shopfloor, 'shopfloor')}
        {renderDropdown('Line', selectedShop?.lines.map(l => l.line_name) || [], selected.line, 'line')}
        {renderDropdown('Station', selectedLine?.stations.map(s => s.station_name) || [], selected.station, 'station')}
        {renderDropdown('Month', months, selected.month, 'month')}
        {renderDropdown('Department', departments, selected.department, 'department')}
      </div>
    </div>
  );
};

export default Dropdown;