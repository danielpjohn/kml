import React, { useState, useEffect } from 'react';

interface DataItem {
  month: string;
  value?: number;
  required?: number;
  available?: number;
  attrition?: number;
}

interface StatItem {
  value: number;
  label: string;
  color: string;
}

interface OperatorItem {
  level: string;
  required: number;
  available: number;
}

interface PlantData {
  plantName: string;
  dashboardTitle: string;
  data: DataItem[];
  bufferData: DataItem[];
  manpowerData: DataItem[];
  attritionData: DataItem[];
  statsData: StatItem[];
  operatorData: OperatorItem[];
  manpowerShortageActions: string[];
}

const months = [
  "Apr 2024", "May 2024", "Jun 2024", "Jul 2024", "Aug 2024", "Sep 2024", 
  "Oct 2024", "Nov 2024", "Dec 2024", "Jan 2025", "Feb 2025", "Mar 2025"
];

const manpowerMonths = [
  "April", "May", "June", "July", "August", "September", 
  "October", "November", "December", "January", "February", "March"
];

const defaultData: PlantData = {
  plantName: "Plant 1",
  dashboardTitle: "DOJO 2.0 Monitoring Dashboard - CTQ Stations",
  data: months.map(month => ({ month, value: 0 })),
  bufferData: months.slice(0, 12).map(month => ({ month, required: 10, available: 0 })),
  manpowerData: manpowerMonths.map(month => ({ month, required: 83, available: 0 })),
  attritionData: months.map(month => ({ month, attrition: 0 })),
  statsData: [
    { value: 5, label: "Total CTQ Stations", color: "dark" },
    { value: 83, label: "Operators Required", color: "blue" },
    { value: 84, label: "Operators Available", color: "blue" },
    { value: 10, label: "Buffer Manpower Required", color: "dark" },
    { value: 7, label: "Buffer Manpower Available", color: "dark" },
  ],
  operatorData: [
    { level: "L1", required: 8, available: 8 },
    { level: "L2", required: 25, available: 24 },
    { level: "L3", required: 25, available: 25 },
    { level: "L4", required: 25, available: 25 },
  ],
  manpowerShortageActions: [
    "Buffer manpower planning",
    "Salary revision",
    "Special perks",
  ]
};

const DashboardSettings: React.FC = () => {
  const [plantData, setPlantData] = useState<PlantData>(defaultData);
  const [savedPlants, setSavedPlants] = useState<string[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<string>("");
  const [actionInput, setActionInput] = useState<string>("");
  
  const clearLocalStorage = () => {
    localStorage.clear();
    alert("Local storage has been cleared!");
  };
  
  // Load saved plants on initial render
  useEffect(() => {
    const plants = JSON.parse(localStorage.getItem('plantList') || '[]');
    setSavedPlants(plants);
    
    // If there are saved plants, load the first one
    if (plants.length > 0) {
      setSelectedPlant(plants[0]);
      loadPlantData(plants[0]);
    }
  }, []);
  
  const loadPlantData = (plantName: string) => {
    const data = localStorage.getItem(`plant_${plantName}`);
    if (data) {
      setPlantData(JSON.parse(data));
    }
  };

  const handlePlantChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const plant = e.target.value;
    setSelectedPlant(plant);
    if (plant) {
      loadPlantData(plant);
    } else {
      setPlantData(defaultData);
    }
  };

  const handlePlantNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlantData({...plantData, plantName: e.target.value});
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlantData({...plantData, dashboardTitle: e.target.value});
  };

  const handleStatsChange = (index: number, field: 'value', value: number) => {
    const newStats = [...plantData.statsData];
    newStats[index][field] = value;
    setPlantData({...plantData, statsData: newStats});
  };

  const handleOperatorDataChange = (index: number, field: 'required' | 'available', value: number) => {
    const newData = [...plantData.operatorData];
    newData[index][field] = value;
    setPlantData({...plantData, operatorData: newData});
  };

  const handleDataChange = (dataType: 'data' | 'bufferData' | 'manpowerData' | 'attritionData', index: number, field: string, value: number) => {
    const newData = [...plantData[dataType]];
    newData[index] = { ...newData[index], [field]: value };
    setPlantData({...plantData, [dataType]: newData});
  };

  const handleAddAction = () => {
    if (actionInput.trim()) {
      setPlantData({
        ...plantData,
        manpowerShortageActions: [...plantData.manpowerShortageActions, actionInput.trim()]
      });
      setActionInput("");
    }
  };

  const handleRemoveAction = (index: number) => {
    const newActions = [...plantData.manpowerShortageActions];
    newActions.splice(index, 1);
    setPlantData({...plantData, manpowerShortageActions: newActions});
  };

  const handleSave = () => {
    // Save current plant data
    localStorage.setItem(`plant_${plantData.plantName}`, JSON.stringify(plantData));
    
    // Update plant list if this is a new plant
    if (!savedPlants.includes(plantData.plantName)) {
      const updatedPlants = [...savedPlants, plantData.plantName];
      localStorage.setItem('plantList', JSON.stringify(updatedPlants));
      setSavedPlants(updatedPlants);
      setSelectedPlant(plantData.plantName);
    }
    
    alert(`Plant "${plantData.plantName}" data saved successfully!`);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Plant Settings</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <label className="block mb-4">
          <span className="text-gray-700 font-medium">Select Existing Plant:</span>
          <select 
            value={selectedPlant} 
            onChange={handlePlantChange} 
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
          >
            <option value="">-- Create New Plant --</option>
            {savedPlants.map(plant => (
              <option key={plant} value={plant}>{plant}</option>
            ))}
          </select>
        </label>
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Basic Information</h2>
        <div className="space-y-4">
          <label className="block">
            <span className="text-gray-700 font-medium">Plant Name:</span>
            <input 
              type="text" 
              value={plantData.plantName} 
              onChange={handlePlantNameChange} 
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
              required
            />
          </label>
          
          <label className="block">
            <span className="text-gray-700 font-medium">Dashboard Title:</span>
            <input 
              type="text" 
              value={plantData.dashboardTitle} 
              onChange={handleTitleChange} 
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
            />
          </label>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Stats Data</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Label</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {plantData.statsData.map((stat, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{stat.label}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      value={stat.value}
                      onChange={(e) => handleStatsChange(index, 'value', parseInt(e.target.value) || 0)}
                      className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-1 border"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Operator Data</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Level</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Required</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Available</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {plantData.operatorData.map((op, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{op.level}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      value={op.required}
                      onChange={(e) => handleOperatorDataChange(index, 'required', parseInt(e.target.value) || 0)}
                      className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-1 border"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      value={op.available}
                      onChange={(e) => handleOperatorDataChange(index, 'available', parseInt(e.target.value) || 0)}
                      className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-1 border"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Monthly Data</h2>
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-700 mb-3">Buffer Data</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Month</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Required</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Available</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {plantData.bufferData.map((item, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{item.month}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="number"
                        value={item.required}
                        onChange={(e) => handleDataChange('bufferData', index, 'required', parseFloat(e.target.value) || 0)}
                        className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-1 border"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="number"
                        value={item.available}
                        onChange={(e) => handleDataChange('bufferData', index, 'available', parseFloat(e.target.value) || 0)}
                        className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-1 border"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Attrition Data</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Month</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attrition</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {plantData.attritionData.map((item, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{item.month}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      value={item.attrition}
                      onChange={(e) => handleDataChange('attritionData', index, 'attrition', parseInt(e.target.value) || 0)}
                      className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-1 border"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Manpower Data</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Month</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Required</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Available</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {plantData.manpowerData.map((item, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{item.month}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      value={item.required}
                      onChange={(e) => handleDataChange('manpowerData', index, 'required', parseInt(e.target.value) || 0)}
                      className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-1 border"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      value={item.available}
                      onChange={(e) => handleDataChange('manpowerData', index, 'available', parseInt(e.target.value) || 0)}
                      className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-1 border"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Value Data</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Month</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {plantData.data.map((item, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{item.month}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      value={item.value}
                      onChange={(e) => handleDataChange('data', index, 'value', parseInt(e.target.value) || 0)}
                      className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-1 border"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Manpower Shortage Actions</h2>
        <div className="space-y-2 mb-4">
          {plantData.manpowerShortageActions.map((action, index) => (
            <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded-md">
              <span className="text-gray-700">{action}</span>
              <button 
                onClick={() => handleRemoveAction(index)} 
                className="text-red-600 hover:text-red-800 font-medium"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <div className="flex space-x-2">
          <input
            type="text"
            value={actionInput}
            onChange={(e) => setActionInput(e.target.value)}
            placeholder="Add new action..."
            className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
          />
          <button 
            onClick={handleAddAction} 
            className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md"
          >
            Add
          </button>
        </div>
      </div>
      
      <div className="flex space-x-4">
        <button 
          onClick={handleSave} 
          className="bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-6 rounded-md"
        >
          Save Plant Data
        </button>
        <button 
          onClick={clearLocalStorage} 
          className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-6 rounded-md"
        >
          Clear Data
        </button>
      </div>
    </div>
  );
};

export default DashboardSettings;