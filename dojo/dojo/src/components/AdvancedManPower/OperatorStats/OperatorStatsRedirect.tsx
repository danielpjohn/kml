import React, { useState, useEffect } from 'react';

type OperatorStats = {
  id: number;
  level: number;
  operator_required: number;
  operator_available: number;
  factory: number;
  factory_name: string;
  department: number;
  department_name: string;
  month: string;
};

type Employee = {
  id: number;
  name: string;
  level: number;
  advancementDate?: string;
};

interface Props {
  factoryId: number | null;
  departmentId: string | null;
  selectedStation?: number | null;
  selectedMonth?: string;
}

const OperatorStatsRedirect: React.FC<Props> = ({ 
  factoryId, 
  departmentId, 
  selectedStation, 
  selectedMonth 
}) => {
  const [data, setData] = useState<OperatorStats[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<OperatorStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!factoryId || !departmentId || !selectedStation || !selectedMonth) {
      setData([]);
      return;
    }

    const fetchOperatorStats = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Updated URL to use get-plan-data endpoint
        const params = new URLSearchParams({
          month: selectedMonth,
          station_id: selectedStation.toString(),
          type: departmentId.toLowerCase()
        });

        const url = `http://127.0.0.1:8000/get-plan-data/?${params.toString()}`;
        
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch operator stats: ${response.status}`);
        }
        
        const json = await response.json();
        
        // Transform the data to match our OperatorStats interface
        const transformedData: OperatorStats[] = [];
        
        // Extract level data from the response
        const prefix = departmentId.toLowerCase();
        for (let level = 1; level <= 4; level++) {
          const requiredKey = `${prefix}_l${level}`;
          const availableKey = `${prefix}_l${level}_available`; // Assuming this key exists
          
          if (json[requiredKey] !== undefined) {
            transformedData.push({
              id: level,
              level: level,
              operator_required: json[requiredKey] || 0,
              operator_available: json[availableKey] || json[requiredKey] || 0, // Fallback to required if available not present
              factory: factoryId,
              factory_name: '', // Not provided in this endpoint
              department: 1, // Default value
              department_name: departmentId.toUpperCase(),
              month: selectedMonth
            });
          }
        }
        
        console.log("Transformed Operator Data:", transformedData);
        setData(transformedData);
      } catch (err) {
        console.error("Error fetching operator requirements:", err);
        setError(err instanceof Error ? err.message : "Unknown error occurred");
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOperatorStats();
  }, [factoryId, departmentId, selectedStation, selectedMonth]);

  const fetchEmployees = async (level: number) => {
    try {
      setEmployees([]); // Clear previous employees while loading
      
      const params = new URLSearchParams({
        level: level.toString()
      });
      
      // Add factory and department filters if needed
      if (factoryId) {
        params.append('factory_id', factoryId.toString());
      }
      if (departmentId) {
        params.append('department_type', departmentId);
      }
      if (selectedStation) {
        params.append('station_id', selectedStation.toString());
      }
      
      const response = await fetch(`http://127.0.0.1:8000/employees/?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch employees: ${response.status}`);
      }
      
      const employees = await response.json();
      setEmployees(employees);
    } catch (err) {
      console.error('Failed to fetch employees:', err);
      setEmployees([]);
    }
  };

  const handleClick = (stat: OperatorStats) => {
    setSelected(stat);
    fetchEmployees(stat.level);
  };

  const getStatus = (available: number, required: number) => {
    if (required === 0) {
      return { text: 'No Requirement', color: '#6B7280' }; // Gray
    }
    
    if (available === required) {
      return { text: 'Optimal', color: '#12c53b' };         // Darker green
    }
    if (available > required) {
      return { text: 'Surplus', color: '#948dffff' };       // Darker lavender
    }
    if (available / required >= 0.95) {
      return { text: 'Near Optimal', color: '#e6e603' };    // Richer yellow-green
    }
    return { text: 'Shortage', color: '#ee583e' };          // Deeper red
  };

  const getDepartmentDisplayName = (departmentId: string) => {
    return departmentId ? departmentId.toUpperCase() : '';
  };

  const getShortageCount = () => {
    return data.reduce((total, stat) => {
      const shortage = Math.max(0, stat.operator_required - stat.operator_available);
      return total + shortage;
    }, 0);
  };

  const getSurplusCount = () => {
    return data.reduce((total, stat) => {
      const surplus = Math.max(0, stat.operator_available - stat.operator_required);
      return total + surplus;
    }, 0);
  };

  if (loading) {
    return (
      <div className="min-h-[300px]">
        <h2 className="sm:text-xl font-bold text-center text-gray-600 mb-4 sm:mb-6 bg-white p-2 sm:p-3 shadow">
          Operators Required Vs Available
        </h2>
        <div className="text-center p-8">
          <div className="animate-pulse">Loading operator stats...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[300px]">
        <h2 className="sm:text-xl font-bold text-center text-gray-600 mb-4 sm:mb-6 bg-white p-2 sm:p-3 shadow">
          Operators Required Vs Available
        </h2>
        <div className="text-center p-8">
          <div className="text-red-600">Error: {error}</div>
        </div>
      </div>
    );
  }

  if (!factoryId || !departmentId || !selectedStation || !selectedMonth) {
    return (
      <div className="min-h-[300px]">
        <h2 className="sm:text-xl font-bold text-center text-gray-600 mb-4 sm:mb-6 bg-white p-2 sm:p-3 shadow">
          Operators Required Vs Available
        </h2>
        <div className="text-center p-8">
          <div className="text-gray-500">
            Please select Factory, Department, Station, and Month to view operator stats
          </div>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="min-h-[300px]">
        <h2 className="sm:text-xl font-bold text-center text-gray-600 mb-4 sm:mb-6 bg-white p-2 sm:p-3 shadow">
          Operators Required Vs Available
        </h2>
        <div className="text-center p-8">
          <div className="text-gray-500">
            No operator data available for {getDepartmentDisplayName(departmentId)} department
          </div>
        </div>
      </div>
    );
  }

  const totalShortage = getShortageCount();
  const totalSurplus = getSurplusCount();

  return (
    <div className="min-h-[300px]">
      <h2 className="sm:text-xl font-bold text-center text-gray-600 mb-4 sm:mb-6 bg-white p-2 sm:p-3 shadow">
        Operators Required Vs Available ({getDepartmentDisplayName(departmentId)})
      </h2>

      {/* Summary Stats */}
      {(totalShortage > 0 || totalSurplus > 0) && (
        <div className="mb-4 flex gap-2 justify-center">
          {totalShortage > 0 && (
            <div className="bg-red-100 border border-red-300 rounded px-3 py-1">
              <span className="text-red-800 text-sm font-semibold">
                Total Shortage: {totalShortage}
              </span>
            </div>
          )}
          {totalSurplus > 0 && (
            <div className="bg-purple-100 border border-purple-300 rounded px-3 py-1">
              <span className="text-purple-800 text-sm font-semibold">
                Total Surplus: {totalSurplus}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="space-y-3 sm:space-y-4">
        {data.map((stat) => {
          const status = getStatus(stat.operator_available, stat.operator_required);
          const shortage = Math.max(0, stat.operator_required - stat.operator_available);
          const surplus = Math.max(0, stat.operator_available - stat.operator_required);
          
          return (
            <div key={stat.id} className="space-y-2">
              <div
                className="flex gap-2 cursor-pointer justify-center hover:opacity-90 transition-opacity"
                onClick={() => handleClick(stat)}
              >
                <div
                  className="rounded-lg p-3 sm:p-4 text-center shadow-[2px_2px_5px_rgba(0,0,0,0.2)] flex-1 max-w-[150px]"
                  style={{ backgroundColor: status.color }}
                >
                  <h3 className="text-xl sm:text-2xl font-bold text-white">{stat.operator_required}</h3>
                  <p className="text-xs sm:text-sm text-white">L{stat.level} Required</p>
                </div>
                <div
                  className="rounded-lg p-3 sm:p-4 text-center shadow-[2px_2px_5px_rgba(0,0,0,0.2)] flex-1 max-w-[150px]"
                  style={{ backgroundColor: status.color }}
                >
                  <h3 className="text-xl sm:text-2xl font-bold text-white">{stat.operator_available}</h3>
                  <p className="text-xs sm:text-sm text-white">L{stat.level} Available</p>
                </div>
              </div>
              
              {/* Shortage/Surplus indicator */}
              {(shortage > 0 || surplus > 0) && (
                <div className="text-center">
                  {shortage > 0 && (
                    <span className="inline-block bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
                      Shortage: {shortage}
                    </span>
                  )}
                  {surplus > 0 && (
                    <span className="inline-block bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">
                      Surplus: {surplus}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {selected && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" 
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white p-4 sm:p-6 rounded-lg w-full max-w-md max-h-[80vh] overflow-y-auto relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setSelected(null)} 
              className="absolute top-2 right-4 text-xl hover:text-gray-600 transition-colors"
            >
              &times;
            </button>
            
            <h3 className="text-lg font-bold mb-2 text-center">
              L{selected.level} Operator Details ({getDepartmentDisplayName(departmentId)})
            </h3>

            <div className="flex justify-between mb-4 gap-2">
              <div className="w-1/2 text-center shadow-xl rounded p-4 bg-gray-50">
                <p className="font-bold text-lg">{selected.operator_required}</p>
                <p className="text-sm text-gray-600">Required</p>
              </div>
              <div className="w-1/2 text-center shadow-xl rounded p-4 bg-gray-50">
                <p className="font-bold text-lg">{selected.operator_available}</p>
                <p className="text-sm text-gray-600">Available</p>
              </div>
            </div>

            {/* Gap Analysis */}
            <div className="mb-4">
              {selected.operator_required !== selected.operator_available && (
                <div className="text-center">
                  <div className="bg-gray-100 p-3 rounded">
                    <p className="font-semibold text-sm">Gap Analysis:</p>
                    {selected.operator_available < selected.operator_required ? (
                      <p className="text-red-600 font-bold">
                        Shortage: {selected.operator_required - selected.operator_available} operators
                      </p>
                    ) : (
                      <p className="text-purple-600 font-bold">
                        Surplus: {selected.operator_available - selected.operator_required} operators
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="text-center mb-4">
              <span 
                className="inline-block px-3 py-1 rounded-full text-white font-semibold text-sm"
                style={{ backgroundColor: getStatus(selected.operator_available, selected.operator_required).color }}
              >
                Status: {getStatus(selected.operator_available, selected.operator_required).text}
              </span>
            </div>

            <h4 className="font-bold text-sm mb-2">Employees:</h4>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {employees.length === 0 ? (
                <div className="text-sm text-center text-gray-500 py-4">
                  <div className="animate-pulse">Loading employees...</div>
                </div>
              ) : (
                employees.map((emp) => (
                  <div key={emp.id} className="bg-gray-100 p-3 rounded hover:bg-gray-200 transition-colors">
                    <p className="font-semibold text-sm">{emp.name}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Level {emp.level} • {emp.advancementDate ? `Exam: ${emp.advancementDate}` : 'No exam date'}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OperatorStatsRedirect;