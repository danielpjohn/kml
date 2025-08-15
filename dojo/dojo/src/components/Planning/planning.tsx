import { useState, useEffect } from 'react';
import { Building, Layers, Zap, Target, Save, X, CheckCircle, ArrowRight, Plus, Loader2 } from 'lucide-react';
import axios from 'axios';

// Define types for API responses
type Factory = {
  id: number;
  name: string;
};

type Department = {
  id: number;
  name: string;
  factory: number;
};

type Line = {
  id: number;
  name: string;
  department: number;
};

type Workstation = {
  id: number;
  name: string;
  line: number;
};

type FactoryStructure = {
  id?: number;
  factory_name: string;
  shop_floors: {
    id?: number;
    shopfloor_name: string;
    lines: {
      id?: number;
      line_name: string;
      stations: {
        id?: number;
        station_name: string;
      }[];
    }[];
  }[];
};

const API_BASE_URL = 'http://127.0.0.1:8000';

// Reusable components
const ProgressBar = ({ step }: { step: number }) => (
  <div className="w-full bg-gray-200 rounded-full h-4 mb-8">
    <div
      className="bg-gradient-to-r from-blue-500 to-purple-600 h-4 rounded-full transition-all duration-500"
      style={{ width: `${step * 50}%` }}
    ></div>
  </div>
);

const SelectionCard = ({
  title,
  icon: Icon,
  children
}: {
  title: string;
  icon: React.ComponentType<any>;
  children: React.ReactNode
}) => (
  <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
      <Icon className="mr-2 text-blue-600" size={20} />
      {title}
    </h3>
    {children}
  </div>
);

const OptionButton = ({
  option,
  isSelected,
  onClick,
  variant = 'default'
}: {
  option: string;
  isSelected: boolean;
  onClick: () => void;
  variant?: 'default' | 'small';
}) => {
  const baseClasses = `rounded-lg font-medium transition-all duration-200 flex items-center justify-center cursor-pointer ${isSelected
      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md'
      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
    }`;

  const sizeClasses = variant === 'small'
    ? 'px-3 py-1.5 text-sm'
    : 'px-4 py-2.5';

  return (
    <div
      className={`${baseClasses} ${sizeClasses}`}
      onClick={onClick}
    >
      {option}
    </div>
  );
};

const RemoveButton = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    className="p-1.5 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
  >
    <X size={16} />
  </button>
);

const Planning = () => {
  // State management
  const [plan, setPlan] = useState<FactoryStructure>({
    factory_name: '',
    shop_floors: []
  });
  const [showSummary, setShowSummary] = useState(false);
  const [newItems, setNewItems] = useState({
    factory: '',
    shopFloor: '',
    line: '',
    station: ''
  });
  const [isSaving, setIsSaving] = useState(false);
  const [savedStructures, setSavedStructures] = useState<FactoryStructure[]>([]);
  const [selectedStructure, setSelectedStructure] = useState<FactoryStructure | null>(null);
  const [data, setData] = useState({
    factories: [] as Factory[],
    shopFloors: [] as Department[],
    lines: [] as Line[],
    stations: [] as Workstation[]
  });
  const [isLoading, setIsLoading] = useState({
    factories: false,
    shopFloors: false,
    lines: false,
    stations: false,
    structures: false
  });

  // API calls
  const fetchData = async (endpoint: string, key: keyof typeof data) => {
    setIsLoading(prev => ({ ...prev, [key]: true }));
    try {
      const response = await axios.get(`${API_BASE_URL}/${endpoint}`);
      setData(prev => ({ ...prev, [key]: response.data }));
    } catch (error) {
      console.error(`Error fetching ${key}:`, error);
    } finally {
      setIsLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  const fetchShopFloors = (factoryId: number) => fetchData(`department/?factory=${factoryId}`, 'shopFloors');
  const fetchLines = (departmentId: number) => fetchData(`line/?department=${departmentId}`, 'lines');
  const fetchStations = (lineId: number) => fetchData(`workstations/?line=${lineId}`, 'stations');
  const fetchFactories = () => fetchData('factory/', 'factories');

  const fetchFactoryStructures = async () => {
    setIsLoading(prev => ({ ...prev, structures: true })); 
    try {
      const response = await axios.get(`${API_BASE_URL}/factory-structures/`);
      setSavedStructures(response.data);
    } catch (error) {
      console.error('Error fetching factory structures:', error);
    } finally {
      setIsLoading(prev => ({ ...prev, structures: false }));
    }
  };

  // Handler functions
  const handleAddNewItem = async (type: keyof typeof newItems) => {
    if (!newItems[type]) return;

    // Map the type to the correct endpoint
    const endpointMap: Record<keyof typeof newItems, string> = {
      factory: 'factory/',
      shopFloor: 'department/',
      line: 'line/',
      station: 'workstations/'
    };
    try {
      await axios.post(`${API_BASE_URL}/${endpointMap[type]}`, { name: newItems[type] });
      setNewItems(prev => ({ ...prev, [type]: '' }));
      // Refresh relevant data
      if (type === 'factory') {
        await fetchFactories();
      } else if (type === 'shopFloor' && plan.factory_name) {
        const factory = data.factories.find(f => f.name === plan.factory_name);
        if (factory) await fetchShopFloors(factory.id);
      }
    } catch (error) {
      console.error(`Error adding ${type}:`, error);
    }
  };

  const handleFactorySelect = (factoryName: string) => {
    const selectedFactory = data.factories.find(f => f.name === factoryName);
    if (selectedFactory) {
      setPlan({
        factory_name: factoryName,
        shop_floors: []
      });
      fetchShopFloors(selectedFactory.id);
      setShowSummary(false);
      setSelectedStructure(null);
    }
  };

  const handleShopFloorSelect = (shopFloorName: string) => {
    const selectedShopFloor = data.shopFloors.find(sf => sf.name === shopFloorName);
    if (selectedShopFloor) {
      setPlan(prev => ({
        ...prev,
        shop_floors: prev.shop_floors.some(sf => sf.shopfloor_name === shopFloorName)
          ? prev.shop_floors
          : [
            ...prev.shop_floors,
            {
              shopfloor_name: shopFloorName,
              id: selectedShopFloor.id,
              lines: []
            }
          ]
      }));
      fetchLines(selectedShopFloor.id);
      setShowSummary(false);
    }
  };

  const handleLineSelect = (shopFloorIndex: number, lineName: string) => {
    const selectedLine = data.lines.find(l => l.name === lineName);
    if (selectedLine) {
      setPlan(prev => {
        const updatedShopFloors = [...prev.shop_floors];
        const shopFloor = updatedShopFloors[shopFloorIndex];

        if (shopFloor.lines.some(l => l.line_name === lineName)) return prev;

        updatedShopFloors[shopFloorIndex] = {
          ...shopFloor,
          lines: [
            ...shopFloor.lines,
            {
              line_name: lineName,
              id: selectedLine.id,
              stations: []
            }
          ]
        };

        return { ...prev, shop_floors: updatedShopFloors };
      });
      fetchStations(selectedLine.id);
      setShowSummary(false);
    }
  };

  const handleStationSelect = (shopFloorIndex: number, lineIndex: number, stationName: string) => {
    const selectedStation = data.stations.find(s => s.name === stationName);
    if (selectedStation) {
      setPlan(prev => {
        const updatedShopFloors = [...prev.shop_floors];
        const updatedLines = [...updatedShopFloors[shopFloorIndex].lines];
        const updatedStations = [...updatedLines[lineIndex].stations];

        const stationIndex = updatedStations.findIndex(s => s.station_name === stationName);
        if (stationIndex === -1) {
          updatedStations.push({
            station_name: stationName,
            id: selectedStation.id
          });
        } else {
          updatedStations.splice(stationIndex, 1);
        }

        updatedLines[lineIndex] = {
          ...updatedLines[lineIndex],
          stations: updatedStations
        };

        updatedShopFloors[shopFloorIndex] = {
          ...updatedShopFloors[shopFloorIndex],
          lines: updatedLines
        };

        return { ...prev, shop_floors: updatedShopFloors };
      });
      setShowSummary(false);
    }
  };

  const removeShopFloor = (index: number) => {
    setPlan(prev => ({
      ...prev,
      shop_floors: prev.shop_floors.filter((_, i) => i !== index)
    }));
  };

  const removeLine = (shopFloorIndex: number, lineIndex: number) => {
    setPlan(prev => {
      const updatedShopFloors = [...prev.shop_floors];
      updatedShopFloors[shopFloorIndex] = {
        ...updatedShopFloors[shopFloorIndex],
        lines: updatedShopFloors[shopFloorIndex].lines.filter((_, i) => i !== lineIndex)
      };
      return { ...prev, shop_floors: updatedShopFloors };
    });
  };

  const saveFactoryStructure = async () => {
    if (!hasCompletePlan()) return;

    setIsSaving(true);
    try {
      if (plan.id) {
        await axios.put(`${API_BASE_URL}/factory-structures/${plan.id}/`, plan);
      } else {
        await axios.post(`${API_BASE_URL}/factory-structures/`, plan);
      }
      await fetchFactoryStructures();
      setShowSummary(true);
    } catch (error) {
      console.error('Error saving factory structure:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const loadStructure = (structure: FactoryStructure) => {
    setPlan(structure);
    setSelectedStructure(structure);
    setShowSummary(false);
    const factory = data.factories.find(f => f.name === structure.factory_name);
    if (factory) fetchShopFloors(factory.id);
  };

  const hasCompletePlan = () => (
    plan.factory_name &&
    plan.shop_floors.length > 0 &&
    plan.shop_floors.some(sf => sf.lines.length > 0 && sf.lines.some(l => l.stations.length > 0))
  );

  const getProgressStep = () => {
    if (!plan.factory_name) return 1;
    if (plan.shop_floors.length === 0) return 1;
    if (!plan.shop_floors.some(sf => sf.lines.length > 0)) return 2;
    if (!plan.shop_floors.some(sf => sf.lines.some(l => l.stations.length > 0))) return 2;
    return 3;
  };

  // Initial data fetch
  useEffect(() => {
    fetchFactories();
    fetchFactoryStructures();
  }, []);

  // Plan summary component
  const PlanSummary = () => (
    <div className="bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 rounded-2xl shadow-xl p-8 border border-green-200">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
          <CheckCircle className="text-white" size={32} />
        </div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">Manufacturing Plan Summary</h3>
        <p className="text-gray-600">Your production hierarchy is ready!</p>
      </div>

      <div className="space-y-8">
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
          <div className="flex items-center justify-center">
            <Building className="text-purple-600 mr-3" size={20} />
            <div>
              <span className="text-sm text-gray-500 block">Factory</span>
              <span className="font-semibold text-gray-800 text-xl">{plan.factory_name}</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100 overflow-x-auto">
          <h4 className="text-xl font-bold text-gray-800 mb-6 text-center">Production Flow Hierarchy</h4>

          <div className="flex flex-col items-center min-w-max">
            {/* Factory Level */}
            <div className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-8 py-4 rounded-xl shadow-lg font-semibold flex items-center mb-6">
              <Building className="mr-3" size={24} />
              {plan.factory_name}
            </div>

            {/* Shop Floors Level */}
            {plan.shop_floors.length > 0 && (
              <>
                <div className="w-0.5 h-8 bg-gradient-to-b from-purple-400 to-blue-400 mb-4"></div>
                <div className="flex flex-col items-center">
                  {plan.shop_floors.length > 1 && (
                    <div className="relative mb-4">
                      <div
                        className="h-0.5 bg-gradient-to-r from-blue-400 to-blue-400"
                        style={{ width: `${(plan.shop_floors.length - 1) * 300 + 160}px` }}
                      ></div>
                      {plan.shop_floors.map((_, idx) => (
                        <div
                          key={idx}
                          className="absolute w-0.5 h-4 bg-blue-400"
                          style={{ left: `${idx * 300 + 80}px`, top: '0px' }}
                        ></div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-12 mb-6">
                    {plan.shop_floors.map((shopFloor, sfIdx) => (
                      <div key={sfIdx} className="flex flex-col items-center">
                        <div className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-6 py-3 rounded-lg shadow-md font-medium flex items-center mb-4">
                          <Layers className="mr-2" size={20} />
                          {shopFloor.shopfloor_name}
                        </div>

                        {shopFloor.lines.length > 0 && (
                          <>
                            <div className="w-0.5 h-6 bg-gradient-to-b from-blue-400 to-green-400 mb-4"></div>
                            <div className="flex flex-col items-center">
                              {shopFloor.lines.length > 1 && (
                                <div className="relative mb-4">
                                  <div
                                    className="h-0.5 bg-gradient-to-r from-green-400 to-green-400"
                                    style={{ width: `${(shopFloor.lines.length - 1) * 200 + 120}px` }}
                                  ></div>
                                  {shopFloor.lines.map((_, idx) => (
                                    <div
                                      key={idx}
                                      className="absolute w-0.5 h-4 bg-green-400"
                                      style={{ left: `${idx * 200 + 60}px`, top: '0px' }}
                                    ></div>
                                  ))}
                                </div>
                              )}

                              <div className="flex gap-8">
                                {shopFloor.lines.map((line, lineIdx) => (
                                  <div key={lineIdx} className="flex flex-col items-center">
                                    <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-5 py-2 rounded-lg shadow-md font-medium flex items-center mb-3">
                                      <Zap className="mr-2" size={18} />
                                      {line.line_name}
                                    </div>

                                    {line.stations.length > 0 && (
                                      <>
                                        <div className="w-0.5 h-6 bg-gradient-to-b from-green-400 to-yellow-400 mb-3"></div>
                                        <div className="flex flex-col items-center">
                                          {line.stations.length > 1 && (
                                            <div className="relative mb-3">
                                              <div
                                                className="h-0.5 bg-gradient-to-r from-yellow-400 to-yellow-400"
                                                style={{ width: `${(line.stations.length - 1) * 80 + 60}px` }}
                                              ></div>
                                              {line.stations.map((_, idx) => (
                                                <div
                                                  key={idx}
                                                  className="absolute w-0.5 h-3 bg-yellow-400"
                                                  style={{ left: `${idx * 80 + 30}px`, top: '0px' }}
                                                ></div>
                                              ))}
                                            </div>
                                          )}

                                          <div className="flex gap-4">
                                            {line.stations.map((station, stationIdx) => (
                                              <div key={stationIdx} className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1.5 rounded-md shadow text-sm font-medium flex items-center">
                                                <Target className="mr-1" size={12} />
                                                {station.station_name}
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <h5 className="text-sm font-semibold text-gray-600 mb-3">Hierarchy Legend:</h5>
            <div className="flex flex-wrap justify-center gap-4 text-xs">
              {[
                { color: 'from-purple-500 to-indigo-600', label: 'Factory' },
                { color: 'from-blue-500 to-cyan-600', label: 'Shop Floor' },
                { color: 'from-green-500 to-emerald-600', label: 'Production Line' },
                { color: 'from-yellow-400 to-orange-500', label: 'Station' }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center">
                  <div className={`w-4 h-4 bg-gradient-to-r ${item.color} rounded mr-2`}></div>
                  <span className="text-gray-600">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between mt-8">
        <button
          onClick={() => setShowSummary(false)}
          className="py-3 px-6 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl font-semibold hover:from-gray-600 hover:to-gray-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center"
        >
          <ArrowRight className="mr-2 rotate-180" size={20} />
          Continue Editing Plan
        </button>

        <button
          onClick={saveFactoryStructure}
          disabled={isSaving}
          className="py-3 px-6 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center"
        >
          {isSaving ? (
            <>
              <Loader2 className="mr-2 animate-spin" size={20} />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2" size={20} />
              Save Plan
            </>
          )}
        </button>
      </div>
    </div>
  );

  const SavedStructuresList = () => (
    <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
        <Save className="mr-2 text-blue-600" size={20} />
        Saved Manufacturing Plans
      </h3>

      {isLoading.structures ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading saved plans...</p>
        </div>
      ) : savedStructures.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No saved manufacturing plans found
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedStructures.map((structure, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer hover:shadow-md ${selectedStructure?.id === structure.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-300'
                }`}
              onClick={() => loadStructure(structure)}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-bold text-gray-800 flex items-center">
                  <Building className="mr-2 text-purple-600" size={18} />
                  {structure.factory_name}
                </h4>
                {selectedStructure?.id === structure.id && (
                  <CheckCircle className="text-green-500" size={18} />
                )}
              </div>
              <div className="text-sm text-gray-600">
                <div className="flex items-center mb-1">
                  <Layers className="mr-1" size={14} />
                  {structure.shop_floors.length} Shop Floors
                </div>
                <div className="flex items-center">
                  <Zap className="mr-1" size={14} />
                  {structure.shop_floors.reduce((acc, sf) => acc + sf.lines.length, 0)} Production Lines
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
            Manufacturing Planning System
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Design your production hierarchy with precision and elegance
          </p>
        </div>

        {/* Add New Items Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Plus className="mr-2 text-blue-600" size={20} />
            Add New Items
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { key: 'factory', label: 'Factory', placeholder: 'Factory name' },
              { key: 'shopFloor', label: 'Shop Floor', placeholder: 'Shop floor name' },
              { key: 'line', label: 'Production Line', placeholder: 'Line name' },
              { key: 'station', label: 'Station', placeholder: 'Station name' }
            ].map((item) => (
              <div key={item.key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{item.label}</label>
                <div className="flex">
                  <input
                    type="text"
                    value={newItems[item.key as keyof typeof newItems]}
                    onChange={(e) => setNewItems(prev => ({ ...prev, [item.key]: e.target.value }))}
                    className="flex-1 rounded-l-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={item.placeholder}
                  />
                  <button
                    onClick={() => handleAddNewItem(item.key as keyof typeof newItems)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-r-lg flex items-center justify-center"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <SavedStructuresList />
        <ProgressBar step={getProgressStep()} />

        {showSummary ? (
          <PlanSummary />
        ) : (
          <div className="space-y-8">
            <SelectionCard title="Choose Manufacturing Factory" icon={Building}>
              {isLoading.factories ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
                  <p className="mt-4 text-gray-600">Loading factories...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {data.factories.map(factory => (
                    <OptionButton
                      key={factory.id}
                      option={factory.name}
                      isSelected={plan.factory_name === factory.name}
                      onClick={() => handleFactorySelect(factory.name)}
                    />
                  ))}
                </div>
              )}
            </SelectionCard>

            {plan.factory_name && (
              <SelectionCard title="Configure Shop Floors & Production Lines" icon={Layers}>
                <div className="mb-6">
                  <h4 className="text-lg font-semibold text-gray-700 mb-4">Available Shop Floors:</h4>
                  {isLoading.shopFloors ? (
                    <div className="text-center py-4">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
                      <p className="mt-2 text-gray-600">Loading shop floors...</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {data.shopFloors.map(shopFloor => (
                        <OptionButton
                          key={shopFloor.id}
                          option={shopFloor.name}
                          isSelected={plan.shop_floors.some(sf => sf.shopfloor_name === shopFloor.name)}
                          onClick={() => handleShopFloorSelect(shopFloor.name)}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {plan.shop_floors.map((shopFloor, shopFloorIndex) => (
                  <div key={shopFloorIndex} className="mb-8 p-6 bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl border-2 border-blue-200 shadow-inner">
                    <div className="flex items-center justify-between mb-6">
                      <h4 className="text-xl font-bold text-gray-800 flex items-center">
                        <Layers className="mr-2 text-blue-600" size={20} />
                        {shopFloor.shopfloor_name}
                      </h4>
                      <RemoveButton onClick={() => removeShopFloor(shopFloorIndex)} />
                    </div>

                    <div className="mb-6">
                      <h5 className="text-lg font-semibold text-gray-700 mb-3">Production Lines:</h5>
                      {isLoading.lines ? (
                        <div className="text-center py-4">
                          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
                          <p className="mt-2 text-gray-600">Loading lines...</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                          {data.lines.map(line => (
                            <OptionButton
                              key={line.id}
                              option={line.name}
                              isSelected={shopFloor.lines.some(l => l.line_name === line.name)}
                              onClick={() => handleLineSelect(shopFloorIndex, line.name)}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {shopFloor.lines.map((line, lineIndex) => (
                      <div key={lineIndex} className="mb-6 p-5 bg-white rounded-lg shadow-md border border-gray-200">
                        <div className="flex items-center justify-between mb-4">
                          <h6 className="text-lg font-semibold text-gray-800 flex items-center">
                            <Zap className="mr-2 text-purple-600" size={18} />
                            {line.line_name}
                          </h6>
                          <RemoveButton onClick={() => removeLine(shopFloorIndex, lineIndex)} />
                        </div>

                        <div>
                          <h6 className="text-md font-medium text-gray-700 mb-3">Select Active Stations:</h6>
                          {isLoading.stations ? (
                            <div className="text-center py-2">
                              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
                              <p className="mt-1 text-gray-600 text-sm">Loading stations...</p>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
                              {data.stations.map(station => (
                                <OptionButton
                                  key={station.id}
                                  option={station.name}
                                  isSelected={line.stations.some(s => s.station_name === station.name)}
                                  onClick={() => handleStationSelect(shopFloorIndex, lineIndex, station.name)}
                                  variant="small"
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </SelectionCard>
            )}

            {hasCompletePlan() && (
              <div className="text-center">
                <button
                  onClick={() => setShowSummary(true)}
                  className="py-4 px-8 bg-gradient-to-r from-green-500 via-blue-500 to-purple-600 text-white rounded-2xl font-bold text-lg hover:from-green-600 hover:via-blue-600 hover:to-purple-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-2 flex items-center mx-auto"
                >
                  <Save className="mr-3" size={24} />
                  Finalize Manufacturing Plan
                  <ArrowRight className="ml-3" size={24} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Planning;