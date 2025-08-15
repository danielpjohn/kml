import React, { useState, useEffect } from 'react';

interface SubLine {
  id: number;
  name: string;
}

interface Station {
  id: number;
  sub_line: {
    id: number;
    name: string;
    main_line: {
      id: number;
      name: string;
      department: {
        id: number;
        name: string;
      };
    };
  };
  station_number: number;
  skill: string;
  minimum_skill_required: string;
  min_operator_required: number;
}

const StationForm: React.FC = () => {
  const [formData, setFormData] = useState({
    id: '',
    sub_line: '',
    station_number: '',
    skill: '',
    minimum_skill_required: '',
    min_operator_required: ''
  });
  const [subLines, setSubLines] = useState<SubLine[]>([]);
  const [stations, setStations] = useState<Station[]>([]);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch sublines using the /sublines/ endpoint
        const subLinesResponse = await fetch('http://127.0.0.1:8000/sublines/');
        if (subLinesResponse.ok) {
          const subLinesData = await subLinesResponse.json();
          setSubLines(subLinesData);
        }

        // Fetch stations
        const stationsResponse = await fetch('http://127.0.0.1:8000/stations/');
        if (stationsResponse.ok) {
          const stationsData = await stationsResponse.json();
          setStations(stationsData);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        if (error instanceof Error) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage('Failed to fetch data. Please try again.');
        }
      }
    };

    fetchData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const url = isEditing 
        ? `http://127.0.0.1:8000/stations/${formData.id}/update/`
        : 'http://127.0.0.1:8000/stations/';
      
      const method = isEditing ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sub_line_id: parseInt(formData.sub_line),
          station_number: parseInt(formData.station_number),
          skill: formData.skill,
          minimum_skill_required: formData.minimum_skill_required,
          min_operator_required: parseInt(formData.min_operator_required)
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to ${isEditing ? 'update' : 'create'} station`);
      }

      setSuccessMessage(`Station ${isEditing ? 'updated' : 'created'} successfully!`);
      resetForm();
      
      // Refresh stations list
      const stationsResponse = await fetch('http://127.0.0.1:8000/stations/');
      if (stationsResponse.ok) {
        const stationsData = await stationsResponse.json();
        setStations(stationsData);
      }
    } catch (error) {
      console.error(`Error ${isEditing ? 'updating' : 'creating'} station:`, error);
      if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage(`Failed to ${isEditing ? 'update' : 'create'} station. Please try again.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      id: '',
      sub_line: '',
      station_number: '',
      skill: '',
      minimum_skill_required: '',
      min_operator_required: ''
    });
    setIsEditing(false);
  };

  const handleEdit = (station: Station) => {
    setFormData({
      id: station.id.toString(),
      sub_line: station.sub_line.id.toString(),
      station_number: station.station_number.toString(),
      skill: station.skill,
      minimum_skill_required: station.minimum_skill_required,
      min_operator_required: station.min_operator_required.toString()
    });
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this station?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/stations/${id}/delete/`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to delete station');
        }

        setStations(stations.filter(station => station.id !== id));
        setSuccessMessage('Station deleted successfully!');
      } catch (error) {
        console.error('Error deleting station:', error);
        if (error instanceof Error) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage('Failed to delete station.');
        }
      }
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto mt-6 p-6 bg-white">
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold mb-6 text-gray-800">
          {isEditing ? 'Edit Station' : 'Add New Station'}
        </h2>
        
        {errorMessage && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
            {errorMessage}
          </div>
        )}
        
        {successMessage && (
          <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isEditing && (
            <input type="hidden" name="id" value={formData.id} />
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sub Line*</label>
              <select
                name="sub_line"
                value={formData.sub_line}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select Sub Line</option>
                {subLines.map((line) => (
                  <option key={line.id} value={line.id}>
                    {line.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Station Number*</label>
              <input
                type="number"
                name="station_number"
                value={formData.station_number}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
                min="1"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Skill*</label>
              <input
                type="text"
                name="skill"
                value={formData.skill}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
                placeholder="Enter skill"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Skill Required*</label>
              <select
                name="minimum_skill_required"
                value={formData.minimum_skill_required}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select Minimum Skill</option>
                <option value="Level 1">Level 1</option>
                <option value="Level 2">Level 2</option>
                <option value="Level 3">Level 3</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Operators Required*</label>
              <input
                type="number"
                name="min_operator_required"
                value={formData.min_operator_required}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
                min="1"
                placeholder="0"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2 bg-gray-500 text-white rounded-md shadow-sm hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 font-medium"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-green-600 text-white rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-green-400 font-medium"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {isEditing ? 'Updating...' : 'Creating...'}
                </>
              ) : isEditing ? 'Update Station' : 'Add Station'}
            </button>
          </div>
        </form>
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Stations List</h3>
        <div className="overflow-x-auto bg-white rounded-lg shadow-sm border">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sub Line
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Main Line
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Station Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Skill
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Min Skill Required
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Min Operators
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stations.length > 0 ? (
                stations.map((station) => (
                  <tr key={station.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {station.sub_line.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {station.sub_line.main_line.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {station.sub_line.main_line.department.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {station.station_number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {station.skill}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {station.minimum_skill_required}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {station.min_operator_required}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 space-x-2">
                      <button
                        onClick={() => handleEdit(station)}
                        className="text-blue-600 hover:text-blue-900 mr-4 font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(station.id)}
                        className="text-red-600 hover:text-red-900 font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-4 text-center text-sm text-gray-500">
                    No stations found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StationForm;