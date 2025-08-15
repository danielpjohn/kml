import React, { useState, useEffect } from 'react';
import axios, { AxiosResponse } from 'axios';

// Configure axios with base URL
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

interface ProductionPlan {
  id?: number;
  month: string;
  year: number;
  factory: number;
  shop_floor: number;
  line: number;
  station: number;
  total_production_plan: number;
  // CTQ
  ctq_l1: number;
  ctq_l2: number;
  ctq_l3: number;
  ctq_l4: number;
  ctq_plan_total: number;
  ctq_actual_total: number;
  // PDI
  pdi_l1: number;
  pdi_l2: number;
  pdi_l3: number;
  pdi_l4: number;
  pdi_plan_total: number;
  pdi_actual_total: number;
}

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

export default function Plan() {
  const [selectedFactory, setSelectedFactory] = useState<number | null>(null);
  const [selectedShopFloor, setSelectedShopFloor] = useState<number | null>(null);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [selectedStation, setSelectedStation] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [factoryStructures, setFactoryStructures] = useState<FactoryStructure[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [productionPlans, setProductionPlans] = useState<ProductionPlan[]>([]);
  const [filteredProductionPlans, setFilteredProductionPlans] = useState<ProductionPlan[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const OPERATORS = ['l1', 'l2', 'l3', 'l4'];
  const METRICS = ['ctq', 'pdi'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  const YEARS = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i);

  // Generate month options - simple list of all months
  const getMonthOptions = () => {
    return MONTHS.map(month => ({
      value: month,
      label: month
    }));
  };

  // Fetch factory structures and production plans from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [factoryResponse, plansResponse] = await Promise.all([
          api.get<FactoryStructure[]>('/factory-structures/'),
          api.get<ProductionPlan[]>('/production-plans/')
        ]);
        
        setFactoryStructures(factoryResponse.data);
        setProductionPlans(plansResponse.data);
        setIsLoading(false);
      } catch (err) {
        setError('Failed to load data. Please try again later.');
        setIsLoading(false);
        console.error('Error fetching data:', err);
      }
    };

    fetchData();
  }, []);

  // Get current production plan based on selections
  const getCurrentPlan = (): ProductionPlan => {
    const existingPlan = productionPlans.find(plan => 
      plan.month === selectedMonth && 
      plan.year === selectedYear &&
      plan.factory === selectedFactory &&
      plan.shop_floor === selectedShopFloor &&
      plan.line === selectedLine &&
      plan.station === selectedStation
    );

    return existingPlan || {
      month: selectedMonth,
      year: selectedYear,
      factory: selectedFactory || 0,
      shop_floor: selectedShopFloor || 0,
      line: selectedLine || 0,
      station: selectedStation || 0,
      total_production_plan: 0,
      ctq_l1: 0,
      ctq_l2: 0,
      ctq_l3: 0,
      ctq_l4: 0,
      ctq_plan_total: 0,
      ctq_actual_total: 0,
      pdi_l1: 0,
      pdi_l2: 0,
      pdi_l3: 0,
      pdi_l4: 0,
      pdi_plan_total: 0,
      pdi_actual_total: 0
    };
  };

  const [currentPlan, setCurrentPlan] = useState<ProductionPlan>(getCurrentPlan());

  // Update current plan when selections change
  useEffect(() => {
    if (selectedMonth && selectedYear && selectedFactory && selectedShopFloor && selectedLine && selectedStation) {
      setCurrentPlan(getCurrentPlan());
    }
  }, [selectedMonth, selectedYear, selectedFactory, selectedShopFloor, selectedLine, selectedStation, productionPlans]);

  // Calculate plan totals when operator values change
  useEffect(() => {
    if (currentPlan) {
      const newPlan = { ...currentPlan };
      
      // Calculate CTQ total
      newPlan.ctq_plan_total = newPlan.ctq_l1 + newPlan.ctq_l2 + newPlan.ctq_l3 + newPlan.ctq_l4;
      
      // Calculate PDI total
      newPlan.pdi_plan_total = newPlan.pdi_l1 + newPlan.pdi_l2 + newPlan.pdi_l3 + newPlan.pdi_l4;
      
      setCurrentPlan(newPlan);
    }
  }, [
    currentPlan?.ctq_l1, currentPlan?.ctq_l2, currentPlan?.ctq_l3, currentPlan?.ctq_l4,
    currentPlan?.pdi_l1, currentPlan?.pdi_l2, currentPlan?.pdi_l3, currentPlan?.pdi_l4
  ]);

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCurrentPlan(prev => ({
      ...prev,
      [name]: Number(value)
    }));
  };

  // Handle month selection
  const handleMonthChange = (value: string) => {
    setSelectedMonth(value);
    setFilteredProductionPlans([]);
  };

  // Save production plan
  const handleSave = async () => {
    if (!selectedMonth || !selectedYear || !selectedFactory || !selectedShopFloor || !selectedLine || !selectedStation) {
      alert('Please select all fields');
      return;
    }

    setIsSaving(true);
    
    try {
      let response: AxiosResponse<ProductionPlan>;
      if (currentPlan.id) {
        // Update existing plan
        response = await api.put(`/production-plans/${currentPlan.id}/`, currentPlan);
        setProductionPlans(prev => 
          prev.map(plan => plan.id === currentPlan.id ? response.data : plan)
        );
      } else {
        // Create new plan
        response = await api.post('/production-plans/', currentPlan);
        setCurrentPlan(response.data);
        setProductionPlans(prev => [...prev, response.data]);
      }
      alert('Saved successfully!');
    } catch (err) {
      alert('Failed to save production plan. Please try again.');
      console.error('Error saving production plan:', err);
    } finally {
      setIsSaving(false);
    }
  };

  // Get factory, shop floor, line, and station names by ID
  const getFactoryName = (id: number) => {
    const factory = factoryStructures.find(f => f.id === id);
    return factory?.factory_name || `Factory ${id}`;
  };

  const getShopFloorName = (factoryId: number, shopFloorId: number) => {
    const factory = factoryStructures.find(f => f.id === factoryId);
    const shopFloor = factory?.shop_floors?.find(sf => sf.id === shopFloorId);
    return shopFloor?.shopfloor_name || `Shop Floor ${shopFloorId}`;
  };

  const getLineName = (factoryId: number, shopFloorId: number, lineId: number) => {
    const factory = factoryStructures.find(f => f.id === factoryId);
    const shopFloor = factory?.shop_floors?.find(sf => sf.id === shopFloorId);
    const line = shopFloor?.lines?.find(l => l.id === lineId);
    return line?.line_name || `Line ${lineId}`;
  };

  const getStationName = (factoryId: number, shopFloorId: number, lineId: number, stationId: number) => {
    const factory = factoryStructures.find(f => f.id === factoryId);
    const shopFloor = factory?.shop_floors?.find(sf => sf.id === shopFloorId);
    const line = shopFloor?.lines?.find(l => l.id === lineId);
    const station = line?.stations?.find(s => s.id === stationId);
    return station?.station_name || `Station ${stationId}`;
  };

  const getFactories = () => {
    return Array.isArray(factoryStructures) ? factoryStructures.map(structure => ({
      value: structure.id,
      label: structure.factory_name
    })) : [];
  };

  const getShopFloors = () => {
    if (!selectedFactory || !Array.isArray(factoryStructures)) return [];
    const factory = factoryStructures.find(f => f.id === selectedFactory);
    return Array.isArray(factory?.shop_floors) ? factory.shop_floors.map(shopFloor => ({
      value: shopFloor.id,
      label: shopFloor.shopfloor_name
    })) : [];
  };

  const getLines = () => {
    if (!selectedFactory || !selectedShopFloor || !Array.isArray(factoryStructures)) return [];
    const factory = factoryStructures.find(f => f.id === selectedFactory);
    const shopFloor = factory?.shop_floors?.find(sf => sf.id === selectedShopFloor);
    return Array.isArray(shopFloor?.lines) ? shopFloor.lines.map(line => ({
      value: line.id,
      label: line.line_name
    })) : [];
  };

  const getStations = () => {
    if (!selectedFactory || !selectedShopFloor || !selectedLine || !Array.isArray(factoryStructures)) return [];
    const factory = factoryStructures.find(f => f.id === selectedFactory);
    const shopFloor = factory?.shop_floors?.find(sf => sf.id === selectedShopFloor);
    const line = shopFloor?.lines?.find(l => l.id === selectedLine);
    return Array.isArray(line?.stations) ? line.stations.map(station => ({
      value: station.id,
      label: station.station_name
    })) : [];
  };

  // Reordered dropdowns with factory structure first and date selection last
  const DROPDOWNS = [
    {
      key: 'factory', label: 'Factory', value: selectedFactory, setter: (value: string) => {
        setSelectedFactory(Number(value));
        setSelectedShopFloor(null);
        setSelectedLine(null);
        setSelectedStation(null);
        setFilteredProductionPlans([]);
      },
      options: getFactories()
    },
    {
      key: 'shopFloor', label: 'Shop Floor', value: selectedShopFloor, setter: (value: string) => {
        setSelectedShopFloor(Number(value));
        setSelectedLine(null);
        setSelectedStation(null);
        setFilteredProductionPlans([]);
      },
      options: getShopFloors()
    },
    {
      key: 'line', label: 'Line', value: selectedLine, setter: (value: string) => {
        setSelectedLine(Number(value));
        setSelectedStation(null);
        setFilteredProductionPlans([]);
      },
      options: getLines()
    },
    {
      key: 'station', label: 'Station', value: selectedStation, setter: (value: string) => {
        setSelectedStation(Number(value));
        setFilteredProductionPlans([]);
      },
      options: getStations()
    },
    {
      key: 'year', label: 'Year', value: selectedYear, setter: (value: string) => {
        setSelectedYear(Number(value));
        setFilteredProductionPlans([]);
      },
      options: YEARS.map(year => ({ value: year, label: year.toString() }))
    },
    {
      key: 'month', label: 'Month', value: selectedMonth, setter: handleMonthChange,
      options: getMonthOptions()
    }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-700">Loading factory data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto p-2">
        <div className="bg-white rounded-xl shadow-lg p-4">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-8 text-center">
            Production Plan Dashboard
          </h1>

          {/* Dropdown filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-10">
            {DROPDOWNS.map(dropdown => (
              <div key={dropdown.key} className="group">
                <label htmlFor={dropdown.key} className="block text-sm font-semibold text-gray-700 mb-2">
                  {dropdown.label}
                </label>
                <select
                  id={dropdown.key}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 bg-white hover:border-gray-300"
                  value={dropdown.value || ''}
                  onChange={(e) => dropdown.setter(e.target.value)}
                  disabled={isLoading || (dropdown.key !== 'month' && dropdown.key !== 'year' && dropdown.options.length === 0)}
                >
                  <option value="">Select {dropdown.label}</option>
                  {dropdown.options.map((option: any) => (
                    <option 
                      key={option.value || option.label} 
                      value={option.value}
                      disabled={option.disabled}
                      className={option.disabled ? 'text-gray-500 italic bg-gray-100' : ''}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {/* Existing Production Plans Table */}
          {(filteredProductionPlans.length > 0 || productionPlans.length > 0) && (
            <div className="mb-10">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {filteredProductionPlans.length > 0 ? 'Filtered Production Plans' : 'All Production Plans'}
              </h2>
              <div className="overflow-x-auto rounded-lg shadow-md border border-gray-200">
                <table className="min-w-full bg-white">
                  <thead>
                    <tr className="bg-gradient-to-r from-green-600 to-teal-600 text-white">
                      <th className="py-3 px-4 text-left font-semibold">Month/Year</th>
                      <th className="py-3 px-4 text-left font-semibold">Factory</th>
                      <th className="py-3 px-4 text-left font-semibold">Shop Floor</th>
                      <th className="py-3 px-4 text-left font-semibold">Line</th>
                      <th className="py-3 px-4 text-left font-semibold">Station</th>
                      <th className="py-3 px-4 text-center font-semibold">Total Plan</th>
                      <th className="py-3 px-4 text-center font-semibold">CTQ Plan</th>
                      <th className="py-3 px-4 text-center font-semibold">CTQ Actual</th>
                      <th className="py-3 px-4 text-center font-semibold">PDI Plan</th>
                      <th className="py-3 px-4 text-center font-semibold">PDI Actual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(filteredProductionPlans.length > 0 ? filteredProductionPlans : productionPlans).map((plan, index) => (
                      <tr key={plan.id || index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                        <td className="py-3 px-4 border-b border-gray-200 font-medium">
                          {plan.month} {plan.year}
                        </td>
                        <td className="py-3 px-4 border-b border-gray-200">
                          {getFactoryName(plan.factory)}
                        </td>
                        <td className="py-3 px-4 border-b border-gray-200">
                          {getShopFloorName(plan.factory, plan.shop_floor)}
                        </td>
                        <td className="py-3 px-4 border-b border-gray-200">
                          {getLineName(plan.factory, plan.shop_floor, plan.line)}
                        </td>
                        <td className="py-3 px-4 border-b border-gray-200">
                          {getStationName(plan.factory, plan.shop_floor, plan.line, plan.station)}
                        </td>
                        <td className="py-3 px-4 border-b border-gray-200 text-center font-semibold">
                          {plan.total_production_plan}
                        </td>
                        <td className="py-3 px-4 border-b border-gray-200 text-center">
                          {plan.ctq_plan_total}
                        </td>
                        <td className="py-3 px-4 border-b border-gray-200 text-center">
                          {plan.ctq_actual_total}
                        </td>
                        <td className="py-3 px-4 border-b border-gray-200 text-center">
                          {plan.pdi_plan_total}
                        </td>
                        <td className="py-3 px-4 border-b border-gray-200 text-center">
                          {plan.pdi_actual_total}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Production Plan Form */}
          {selectedMonth && selectedYear && selectedFactory && selectedShopFloor && selectedLine && selectedStation && (
            <div className="overflow-x-auto rounded-lg shadow-md border border-gray-200 mb-6">
              <table className="min-w-full bg-white">
                <thead>
                  <tr className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                    <th className="py-4 px-6 text-left font-semibold">Month/Year</th>
                    <th className="py-4 px-6 text-left font-semibold">Total Production Plan</th>
                    {METRICS.map(metric => (
                      <th key={metric} className="py-4 px-6 text-center font-semibold border-l border-blue-500" colSpan={OPERATORS.length + 2}>
                        {metric.toUpperCase()} Operators
                      </th>
                    ))}
                  </tr>
                  <tr className="bg-blue-50">
                    <th className="py-3 px-6 border-b border-gray-200"></th>
                    <th className="py-3 px-6 border-b border-gray-200"></th>
                    {METRICS.map(metric => (
                      <React.Fragment key={metric}>
                        {OPERATORS.map(op => (
                          <th key={op} className="py-3 px-6 border-b border-gray-200 text-center font-medium text-gray-700 border-l border-gray-300">
                            {op.toUpperCase()}
                          </th>
                        ))}
                        <th className="py-3 px-6 border-b border-gray-200 text-center font-medium text-gray-700 border-l border-gray-300">Plan Total</th>
                        <th className="py-3 px-6 border-b border-gray-200 text-center font-medium text-gray-700">Actual Total</th>
                      </React.Fragment>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-white">
                    <td className="py-4 px-6 border-b border-gray-200 font-medium text-gray-900">
                      {selectedMonth} {selectedYear}
                    </td>
                    <td className="py-4 px-6 border-b border-gray-200">
                      <input
                        type="number"
                        name="total_production_plan"
                        value={currentPlan.total_production_plan}
                        onChange={handleInputChange}
                        className="w-full p-1 border border-gray-300 rounded"
                      />
                    </td>
                    
                    {/* CTQ Inputs */}
                    {OPERATORS.map(op => (
                      <td key={`ctq-${op}`} className="py-4 px-6 border-b border-gray-200 text-center border-l border-gray-300">
                        <input
                          type="number"
                          name={`ctq_${op}`}
                          value={currentPlan[`ctq_${op}` as keyof ProductionPlan]}
                          onChange={handleInputChange}
                          className="w-full p-1 border border-gray-300 rounded text-center"
                        />
                      </td>
                    ))}
                    <td className="py-4 px-6 border-b border-gray-200 text-center border-l border-gray-300">
                      <input
                        type="number"
                        name="ctq_plan_total"
                        value={currentPlan.ctq_plan_total}
                        onChange={handleInputChange}
                        className="w-full p-1 border border-gray-300 rounded text-center bg-blue-50"
                        readOnly
                      />
                    </td>
                    <td className="py-4 px-6 border-b border-gray-200 text-center">
                      <input
                        type="number"
                        name="ctq_actual_total"
                        value={currentPlan.ctq_actual_total}
                        onChange={handleInputChange}
                        className="w-full p-1 border border-gray-300 rounded text-center bg-blue-50"
                      />
                    </td>
                    
                    {/* PDI Inputs */}
                    {OPERATORS.map(op => (
                      <td key={`pdi-${op}`} className="py-4 px-6 border-b border-gray-200 text-center border-l border-gray-300">
                        <input
                          type="number"
                          name={`pdi_${op}`}
                          value={currentPlan[`pdi_${op}` as keyof ProductionPlan]}
                          onChange={handleInputChange}
                          className="w-full p-1 border border-gray-300 rounded text-center"
                        />
                      </td>
                    ))}
                    <td className="py-4 px-6 border-b border-gray-200 text-center border-l border-gray-300">
                      <input
                        type="number"
                        name="pdi_plan_total"
                        value={currentPlan.pdi_plan_total}
                        onChange={handleInputChange}
                        className="w-full p-1 border border-gray-300 rounded text-center bg-blue-50"
                        readOnly
                      />
                    </td>
                    <td className="py-4 px-6 border-b border-gray-200 text-center">
                      <input
                        type="number"
                        name="pdi_actual_total"
                        value={currentPlan.pdi_actual_total}
                        onChange={handleInputChange}
                        className="w-full p-1 border border-gray-300 rounded text-center bg-blue-50"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Save Button */}
          <div className="flex justify-center">
            <button
              onClick={handleSave}
              disabled={isSaving || !selectedMonth || !selectedYear || !selectedFactory || !selectedShopFloor || !selectedLine || !selectedStation}
              className={`px-8 py-3 rounded-lg text-white font-semibold ${
                isSaving || !selectedMonth || !selectedYear || !selectedFactory || !selectedShopFloor || !selectedLine || !selectedStation
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-700'
              } transition-colors duration-200`}
            >
              {isSaving ? 'Saving...' : 'Save Production Plan'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}