import React, { useState, useEffect } from 'react';

interface Level {
  id: number;
  name: string;
  line: number;
}

interface Line {
  id: number;
  name: string;
}

interface Day {
  id: number;
  day: string;
  level: number;
}

const DayForm: React.FC = () => {
  const formRef = React.useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    id: '',
    day: '',
    level: ''
  });
  const [levels, setLevels] = useState<Level[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [days, setDays] = useState<Day[]>([]);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [levelsRes, linesRes, daysRes] = await Promise.all([
        fetch('http://127.0.0.1:8000/levels/'),
        fetch('http://127.0.0.1:8000/lines/'),
        fetch('http://127.0.0.1:8000/days/')
      ]);
      
      if (!levelsRes.ok || !linesRes.ok || !daysRes.ok) {
        throw new Error('Failed to fetch data');
      }
      
      const levelsData = await levelsRes.json();
      const linesData = await linesRes.json();
      const daysData = await daysRes.json();
      
      setLevels(levelsData);
      setLines(linesData);
      setDays(daysData);
    } catch (error) {
      console.error('Error fetching data:', error);
      setErrorMessage('Failed to fetch data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.day || !formData.level) {
      setErrorMessage('Please fill in all required fields');
      return;
    }
    
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const url = isEditing 
        ? `http://127.0.0.1:8000/days/${formData.id}/`
        : 'http://127.0.0.1:8000/days/';
      
      const method = isEditing ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          day: formData.day,
          level: Number(formData.level)
        })
      });

      if (!response.ok) {
        throw new Error('Failed to save day');
      }

      setSuccessMessage(`Day ${isEditing ? 'updated' : 'created'} successfully!`);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving day:', error);
      setErrorMessage(`Failed to ${isEditing ? 'update' : 'create'} day. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      id: '',
      day: '',
      level: ''
    });
    setIsEditing(false);
  };

  const handleEdit = (day: Day) => {
    setFormData({
      id: day.id.toString(),
      day: day.day,
      level: day.level.toString()
    });
    setIsEditing(true);

    if (formRef.current) {
      const offsetTop = formRef.current.getBoundingClientRect().top + window.scrollY - 50;
      window.scrollTo({ top: offsetTop, behavior: 'smooth' });
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this day?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/days/${id}/`, {
          method: 'DELETE'
        });

        if (!response.ok) {
          throw new Error('Failed to delete day');
        }

        setSuccessMessage('Day deleted successfully!');
        fetchData();
      } catch (error) {
        console.error('Error deleting day:', error);
        setErrorMessage('Failed to delete day. Please try again.');
      }
    }
  };

  const getLevelDisplayName = (levelName: string) => {
    return levelName.replace('_', ' ').toUpperCase();
  };

  const getLineName = (levelId: number) => {
    const level = levels.find(l => l.id === levelId);
    if (!level) return 'Unknown Line';
    
    const line = lines.find(l => l.id === level.line);
    return line ? line.name : 'Unknown Line';
  };

  const getLevelName = (levelId: number) => {
    const level = levels.find(l => l.id === levelId);
    return level ? getLevelDisplayName(level.name) : 'Unknown Level';
  };

  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('');
        setErrorMessage('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, errorMessage]);

  return (
  <div className="max-w-[1440px] mx-auto mt-6  bg-white">
      <div ref={formRef} className="bg-gray-50 p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold mb-6 text-gray-800">
          {isEditing ? 'Edit Day' : 'Add New Day'}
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

        <div onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="level" className="block text-sm font-medium text-gray-700 mb-2">
                  Level *
                </label>
                <select
                  id="level"
                  name="level"
                  value={formData.level}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={loading}
                  required
                >
                  <option value="">Select Level</option>
                  {levels.map(level => (
                    <option key={level.id} value={level.id.toString()}>
                      {getLevelDisplayName(level.name)} (Line: {getLineName(level.id)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="day" className="block text-sm font-medium text-gray-700 mb-2">
                  Day *
                </label>
                <input
                  id="day"
                  type="text"
                  name="day"
                  value={formData.day}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g. Day 1"
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              {isEditing && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-2 bg-gray-500 text-white rounded-md shadow-sm hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 font-medium"
                  disabled={loading}
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                onClick={handleSubmit}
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
                ) : isEditing ? 'Update Day' : 'Add Day'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Days List</h3>
        <div className="overflow-x-auto bg-white rounded-lg shadow-sm border">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Day
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Level
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Line
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading && days.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : days.length > 0 ? (
                days.map((day) => (
                  <tr key={day.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {day.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {day.day}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getLevelName(day.level)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getLineName(day.level)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 space-x-2">
                      <button
                        onClick={() => handleEdit(day)}
                        className="text-blue-600 hover:text-blue-900 mr-4 font-medium"
                        disabled={loading}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(day.id)}
                        className="text-red-600 hover:text-red-900 font-medium"
                        disabled={loading}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                    No days found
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

export default DayForm;