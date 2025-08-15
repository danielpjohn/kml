import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';

const PROCESS_CRITICALITY_LEVELS = ['High', 'Medium', 'Low'];
const SKILL_LEVELS = [1, 2, 3, 4];

interface Operation {
  id?: number;
  name: string;
  minimum_skill_required: number;
  process_criticality: string;
  skill_matrix?: number; // Changed to number to match backend expectation
}

interface SkillMatrix {
  id: number; // Changed to number to match backend expectation
  name: string;
}

interface FormState {
  name: string;
  minimum_skill_required: string;
  process_criticality: string;
  skill_matrix: string; // Keep as string for form handling, convert before submit
}

interface Message {
  type: 'success' | 'error' | '';
  text: string;
}

const OperationCard = () => {
  const [operation, setOperation] = useState<FormState>({
    name: '',
    minimum_skill_required: '',
    process_criticality: '',
    skill_matrix: ''
  });

  const [skillMatrixOptions, setSkillMatrixOptions] = useState<SkillMatrix[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [message, setMessage] = useState<Message>({ type: '', text: '' });

  // Fetch skill matrix options
  useEffect(() => {
    const fetchSkillMatrix = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('http://127.0.0.1:8000/departments/lists/');
        if (response.ok) {
          const data = await response.json();
          console.log('API Response:', data);

          // Handle the response format you shared
          if (data && data.departments && Array.isArray(data.departments)) {
            // Convert department names to SkillMatrix objects with index as id
            const formattedOptions: SkillMatrix[] = data.departments.map(
              (dept: string, index: number) => ({
                id: index + 1, // Generate numeric IDs
                name: dept
              })
            );
            setSkillMatrixOptions(formattedOptions);
          } else {
            console.error('Unexpected API response format:', data);
            setSkillMatrixOptions([]);
            setMessage({ type: 'error', text: 'Invalid data format from server' });
          }
        } else {
          setMessage({ type: 'error', text: 'Failed to fetch skill matrix options' });
        }
      } catch (error) {
        setMessage({ type: 'error', text: 'Error fetching skill matrix options' });
        console.error('Error:', error);
        setSkillMatrixOptions([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSkillMatrix();
  }, []);

  const handleInputChange = (field: keyof FormState, value: string) => {
    setOperation(prev => ({
      ...prev,
      [field]: value
    }));
    if (message.text) {
      setMessage({ type: '', text: '' });
    }
  };

  const handleSubmit = async () => {
    if (!operation.name.trim()) {
      setMessage({ type: 'error', text: 'Operation name is required' });
      return;
    }
    if (!operation.minimum_skill_required) {
      setMessage({ type: 'error', text: 'Minimum skill level is required' });
      return;
    }
    if (!operation.process_criticality) {
      setMessage({ type: 'error', text: 'Process criticality is required' });
      return;
    }

    setIsSubmitting(true);

    try {
      const submitData: Operation = {
        name: operation.name.trim(),
        minimum_skill_required: parseInt(operation.minimum_skill_required),
        process_criticality: operation.process_criticality,
        // Convert skill_matrix string to number if it exists
        ...(operation.skill_matrix && {
          skill_matrix: parseInt(operation.skill_matrix)
        })
      };

      const response = await fetch('http://127.0.0.1:8000/operations/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData)
      });

      if (response.ok) {
        await response.json();
        setMessage({ type: 'success', text: 'Operation created successfully!' });
        setOperation({
          name: '',
          minimum_skill_required: '',
          process_criticality: '',
          skill_matrix: ''
        });
      } else {
        const errorData = await response.json();
        setMessage({
          type: 'error',
          text: errorData.detail || 'Failed to create operation'
        });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error occurred' });
      console.error('Error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full p-4">
      <div className="bg-white rounded-lg shadow-md border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-center text-gray-800">
            Create Operation
          </h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {/* First Row - Operation Name and Minimum Skill Level */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Operation Name *
                </label>
                <input
                  id="name"
                  type="text"
                  value={operation.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Enter operation name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label htmlFor="skill" className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Skill Level Required *
                </label>
                <select
                  id="skill"
                  value={operation.minimum_skill_required}
                  onChange={(e) => handleInputChange('minimum_skill_required', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select skill level</option>
                  {SKILL_LEVELS.map((level) => (
                    <option key={level} value={level.toString()}>
                      Level {level}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Second Row - Process Criticality and Skill Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="criticality" className="block text-sm font-medium text-gray-700 mb-1">
                  Process Criticality *
                </label>
                <select
                  id="criticality"
                  value={operation.process_criticality}
                  onChange={(e) => handleInputChange('process_criticality', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select criticality level</option>
                  {PROCESS_CRITICALITY_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="skillMatrix" className="block text-sm font-medium text-gray-700 mb-1">
                  Skill Matrix (Optional)
                </label>
                <select
                  id="skillMatrix"
                  value={operation.skill_matrix}
                  onChange={(e) => handleInputChange('skill_matrix', e.target.value)}
                  disabled={isLoading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  <option value="">
                    {isLoading ? "Loading..." : "Select skill matrix"}
                  </option>
                  {skillMatrixOptions.map((option) => (
                    <option key={option.id} value={option.id.toString()}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Message Display */}
            {message.text && (
              <div className={`p-3 rounded-md ${message.type === 'success'
                  ? 'bg-green-50 border border-green-200 text-green-700'
                  : 'bg-red-50 border border-red-200 text-red-700'
                }`}>
                {message.text}
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end pt-4 border-t">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                 <Save className="mr-2" size={16} />
                {isSubmitting ? 'Creating...' : 'Create Operation'}
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default OperationCard;