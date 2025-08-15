import React, { useState, useEffect } from 'react';

interface SkillTraining {
  id: number;
  title: string;
  level: number;
}

interface Day {
  id: number;
  day: string;
  level: number;
}

interface Level {
  id: number;
  name: string;
  line: number;
}

interface Line {
  id: number;
  name: string;
}

interface SubTopic {
  id: number;
  title: string;
  skill_training: number;
  day: number;
}

const SubTopicForm: React.FC = () => {
  const formRef = React.useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    id: '',
    title: '',
    skill_training: '',
    day: ''
  });
  const [skillTrainings, setSkillTrainings] = useState<SkillTraining[]>([]);
  const [days, setDays] = useState<Day[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);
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
      const [skillTrainingsRes, daysRes, levelsRes, linesRes, subTopicsRes] = await Promise.all([
        fetch('http://127.0.0.1:8000/skill-trainings/'),
        fetch('http://127.0.0.1:8000/days/'),
        fetch('http://127.0.0.1:8000/levels/'),
        fetch('http://127.0.0.1:8000/lines/'),
        fetch('http://127.0.0.1:8000/subtopics/')
      ]);
      
      if (!skillTrainingsRes.ok || !daysRes.ok || !levelsRes.ok || !linesRes.ok || !subTopicsRes.ok) {
        throw new Error('Failed to fetch data');
      }
      
      const skillTrainingsData = await skillTrainingsRes.json();
      const daysData = await daysRes.json();
      const levelsData = await levelsRes.json();
      const linesData = await linesRes.json();
      const subTopicsData = await subTopicsRes.json();
      
      setSkillTrainings(skillTrainingsData);
      setDays(daysData);
      setLevels(levelsData);
      setLines(linesData);
      setSubTopics(subTopicsData);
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
    
    if (!formData.title || !formData.skill_training || !formData.day) {
      setErrorMessage('Please fill in all required fields');
      return;
    }
    
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const url = isEditing 
        ? `http://127.0.0.1:8000/subtopics/${formData.id}/`
        : 'http://127.0.0.1:8000/subtopics/';
      
      const method = isEditing ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.title,
          skill_training: Number(formData.skill_training),
          day: Number(formData.day)
        })
      });

      if (!response.ok) {
        throw new Error('Failed to save subtopic');
      }

      setSuccessMessage(`Subtopic ${isEditing ? 'updated' : 'created'} successfully!`);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving subtopic:', error);
      setErrorMessage(`Failed to ${isEditing ? 'update' : 'create'} subtopic. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      id: '',
      title: '',
      skill_training: '',
      day: ''
    });
    setIsEditing(false);
  };

  const handleEdit = (subTopic: SubTopic) => {
    setFormData({
      id: subTopic.id.toString(),
      title: subTopic.title,
      skill_training: subTopic.skill_training.toString(),
      day: subTopic.day.toString()
    });
    setIsEditing(true);

    if (formRef.current) {
      const offsetTop = formRef.current.getBoundingClientRect().top + window.scrollY - 50;
      window.scrollTo({ top: offsetTop, behavior: 'smooth' });
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this subtopic?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/subtopics/${id}/`, {
          method: 'DELETE'
        });

        if (!response.ok) {
          throw new Error('Failed to delete subtopic');
        }

        setSuccessMessage('Subtopic deleted successfully!');
        fetchData();
      } catch (error) {
        console.error('Error deleting subtopic:', error);
        setErrorMessage('Failed to delete subtopic. Please try again.');
      }
    }
  };

  const getSkillTrainingTitle = (skillTrainingId: number) => {
    const skillTraining = skillTrainings.find(st => st.id === skillTrainingId);
    return skillTraining ? skillTraining.title : 'Unknown Skill Training';
  };

  const getDayName = (dayId: number) => {
    const day = days.find(d => d.id === dayId);
    return day ? day.day : 'Unknown Day';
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

  const getSkillTrainingLevel = (skillTrainingId: number) => {
    const skillTraining = skillTrainings.find(st => st.id === skillTrainingId);
    return skillTraining ? skillTraining.level : 0;
  };

  // const getDayLevel = (dayId: number) => {
  //   const day = days.find(d => d.id === dayId);
  //   return day ? day.level : 0;
  // };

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
          {isEditing ? 'Edit Subtopic' : 'Add New Subtopic'}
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label htmlFor="skill_training" className="block text-sm font-medium text-gray-700 mb-2">
                  Skill Training *
                </label>
                <select
                  id="skill_training"
                  name="skill_training"
                  value={formData.skill_training}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={loading}
                  required
                >
                  <option value="">Select Skill Training</option>
                  {skillTrainings.map(skillTraining => (
                    <option key={skillTraining.id} value={skillTraining.id.toString()}>
                      {skillTraining.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="day" className="block text-sm font-medium text-gray-700 mb-2">
                  Day *
                </label>
                <select
                  id="day"
                  name="day"
                  value={formData.day}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={loading}
                  required
                >
                  <option value="">Select Day</option>
                  {days.map(day => (
                    <option key={day.id} value={day.id.toString()}>
                      {day.day}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Subtopic Title *
                </label>
                <input
                  id="title"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter subtopic title"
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
                ) : isEditing ? 'Update Subtopic' : 'Add Subtopic'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Subtopics List</h3>
        <div className="overflow-x-auto bg-white rounded-lg shadow-sm border">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Skill Training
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
              {loading && subTopics.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : subTopics.length > 0 ? (
                subTopics.map((subTopic) => (
                  <tr key={subTopic.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {subTopic.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {subTopic.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getSkillTrainingTitle(subTopic.skill_training)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getDayName(subTopic.day)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getLevelName(getSkillTrainingLevel(subTopic.skill_training))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getLineName(getSkillTrainingLevel(subTopic.skill_training))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 space-x-2">
                      <button
                        onClick={() => handleEdit(subTopic)}
                        className="text-blue-600 hover:text-blue-900 mr-4 font-medium"
                        disabled={loading}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(subTopic.id)}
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
                  <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">
                    No subtopics found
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

export default SubTopicForm;