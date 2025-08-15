import { useState, useEffect } from 'react';
import { Save, RefreshCw } from 'lucide-react';

const SKILL_LEVELS = [1, 2, 3, 4];

interface OperatorLevel {
  id?: number;
  operation: number;
  employee: number;
  level: number;
  skill_matrix?: number;
  employee_name?: string;
  operation_name?: string;
  shop_department?: string;
}

interface SkillMatrix {
  id: number;
  name: string;
  shop_department: string;
}

interface Operation {
  id: number;
  name: string;
}

const OperatorLevelsComponent = () => {
  const [operatorLevels, setOperatorLevels] = useState<OperatorLevel[]>([]);
  const [skillMatrices, setSkillMatrices] = useState<SkillMatrix[]>([]);
  const [operations, setOperations] = useState<Operation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const API_BASE_URL = 'http://127.0.0.1:8000';

  // Get unique dropdown options for employees from operatorLevels
  const employees = Array.from(
    new Map(
      operatorLevels.map(item => [item.employee, {
        id: item.employee,
        name: item.employee_name || `Employee ${item.employee}`
      }])
    ).values()
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch data from all endpoints in parallel
        const [operatorLevelsResponse, skillMatricesResponse, operationsResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/operator-levels/`),
          fetch(`${API_BASE_URL}/skill-matrix/`),
          fetch(`${API_BASE_URL}/operations/`)
        ]);

        if (!operatorLevelsResponse.ok || !skillMatricesResponse.ok || !operationsResponse.ok) {
          throw new Error('Failed to fetch data from one or more endpoints');
        }

        const [operatorLevelsData, skillMatricesData, operationsData] = await Promise.all([
          operatorLevelsResponse.json(),
          skillMatricesResponse.json(),
          operationsResponse.json()
        ]);

        // ✅ Log the data
        // console.log('Operator Levels:', operatorLevelsData);
        // console.log('Skill Matrices:', skillMatricesData);
        // console.log('Operations:', operationsData);

        setOperatorLevels(operatorLevelsData.results || operatorLevelsData);
        setSkillMatrices(skillMatricesData.results || skillMatricesData);
        setOperations(operationsData.results || operationsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);


  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/operator-levels/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          operator_levels: operatorLevels.map(({ operation, employee, level, skill_matrix }) => ({
            operation, employee, level, skill_matrix
          }))
        }),
      });

      if (!response.ok) throw new Error('Failed to save operator levels');

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while saving');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <div className="flex items-center justify-center py-8">
          <RefreshCw className="animate-spin mr-2" size={20} />
          <span>Loading operator levels...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Operator Levels</h2>
        <button
          onClick={() => window.location.reload()}
          className="inline-flex items-center px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
        >
          <RefreshCw className="mr-1" size={14} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Skill Matrix</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select SkillMatrix</option>
              {skillMatrices.map(matrix => (
                <option key={matrix.id} value={matrix.id}>
                  {matrix.shop_department || `Matrix ${matrix.id}`}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Operation</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Operation</option>
              {operations.map(op => (
                <option key={op.id} value={op.id}>{op.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Employee</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Employee</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Skill Level</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {SKILL_LEVELS.map(level => (
                <option key={level} value={level}>Level {level}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="mr-2" size={16} />
            {isSubmitting ? 'Submitting...' : 'Save Operations'}
          </button>
        </div>

        {success && (
          <div className="mt-4 p-3 bg-green-50 text-green-700 text-sm rounded-md border border-green-200">
            Operator Levels saved successfully!
          </div>
        )}
      </div>
    </div>
  );
};

export default OperatorLevelsComponent;