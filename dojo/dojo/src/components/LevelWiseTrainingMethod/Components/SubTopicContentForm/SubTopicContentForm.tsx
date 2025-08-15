import React, { useState, useEffect } from 'react';

interface SubTopic {
  id: number;
  title: string;
  skill_training: number;
  day: number;
}

interface SubTopicContent {
  id: number;
  title: string;
  subtopic: number;
}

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

const SubTopicContentForm: React.FC = () => {
  const formRef = React.useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    id: '',
    title: '',
    subtopic: ''
  });
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);
  const [subTopicContents, setSubTopicContents] = useState<SubTopicContent[]>([]);
  const [skillTrainings, setSkillTrainings] = useState<SkillTraining[]>([]);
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
      const [subTopicsRes, subTopicContentsRes, skillTrainingsRes, daysRes] = await Promise.all([
        fetch('http://127.0.0.1:8000/subtopics/'),
        fetch('http://127.0.0.1:8000/subtopic-contents/'),
        fetch('http://127.0.0.1:8000/skill-trainings/'),
        fetch('http://127.0.0.1:8000/days/')
      ]);
      
      if (!subTopicsRes.ok || !subTopicContentsRes.ok || !skillTrainingsRes.ok || !daysRes.ok) {
        throw new Error('Failed to fetch data');
      }
      
      const subTopicsData = await subTopicsRes.json();
      const subTopicContentsData = await subTopicContentsRes.json();
      const skillTrainingsData = await skillTrainingsRes.json();
      const daysData = await daysRes.json();
      
      setSubTopics(subTopicsData);
      setSubTopicContents(subTopicContentsData);
      setSkillTrainings(skillTrainingsData);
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
    
    if (!formData.title || !formData.subtopic) {
      setErrorMessage('Please fill in all required fields');
      return;
    }
    
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const url = isEditing 
        ? `http://127.0.0.1:8000/subtopic-contents/${formData.id}/`
        : 'http://127.0.0.1:8000/subtopic-contents/';
      
      const method = isEditing ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.title,
          subtopic: Number(formData.subtopic)
        })
      });

      if (!response.ok) {
        throw new Error('Failed to save subtopic content');
      }

      setSuccessMessage(`Subtopic content ${isEditing ? 'updated' : 'created'} successfully!`);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving subtopic content:', error);
      setErrorMessage(`Failed to ${isEditing ? 'update' : 'create'} subtopic content. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      id: '',
      title: '',
      subtopic: ''
    });
    setIsEditing(false);
  };

  const handleEdit = (subTopicContent: SubTopicContent) => {
    setFormData({
      id: subTopicContent.id.toString(),
      title: subTopicContent.title,
      subtopic: subTopicContent.subtopic.toString()
    });
    setIsEditing(true);

    if (formRef.current) {
      const offsetTop = formRef.current.getBoundingClientRect().top + window.scrollY - 50;
      window.scrollTo({ top: offsetTop, behavior: 'smooth' });
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this subtopic content?')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/subtopic-contents/${id}/`, {
          method: 'DELETE'
        });

        if (!response.ok) {
          throw new Error('Failed to delete subtopic content');
        }

        setSuccessMessage('Subtopic content deleted successfully!');
        fetchData();
      } catch (error) {
        console.error('Error deleting subtopic content:', error);
        setErrorMessage('Failed to delete subtopic content. Please try again.');
      }
    }
  };

  const getSubTopicTitle = (subTopicId: number) => {
    const subTopic = subTopics.find(st => st.id === subTopicId);
    return subTopic ? subTopic.title : 'Unknown SubTopic';
  };

  const getSkillTrainingTitle = (subTopicId: number) => {
    const subTopic = subTopics.find(st => st.id === subTopicId);
    if (!subTopic) return 'Unknown Skill Training';
    
    const skillTraining = skillTrainings.find(st => st.id === subTopic.skill_training);
    return skillTraining ? skillTraining.title : 'Unknown Skill Training';
  };

  const getDayName = (subTopicId: number) => {
    const subTopic = subTopics.find(st => st.id === subTopicId);
    if (!subTopic) return 'Unknown Day';
    
    const day = days.find(d => d.id === subTopic.day);
    return day ? day.day : 'Unknown Day';
  };

  const getDayOrder = (subTopicId: number) => {
    const subTopic = subTopics.find(st => st.id === subTopicId);
    if (!subTopic) return 999; // Put unknown days at the end
    
    const day = days.find(d => d.id === subTopic.day);
    if (!day) return 999;
    
    // Extract day number from day name (e.g., "Day 1" -> 1)
    const dayMatch = day.day.match(/\d+/);
    return dayMatch ? parseInt(dayMatch[0]) : 999;
  };

  // Sort subtopic contents by day order
  const sortedSubTopicContents = [...subTopicContents].sort((a, b) => {
    const dayOrderA = getDayOrder(a.subtopic);
    const dayOrderB = getDayOrder(b.subtopic);
    return dayOrderA - dayOrderB;
  });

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
          {isEditing ? 'Edit SubTopic Content' : 'Add New SubTopic Content'}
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
                <label htmlFor="subtopic" className="block text-sm font-medium text-gray-700 mb-2">
                  SubTopic *
                </label>
                <select
                  id="subtopic"
                  name="subtopic"
                  value={formData.subtopic}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={loading}
                  required
                >
                  <option value="">Select SubTopic</option>
                  {subTopics.map(subTopic => (
                    <option key={subTopic.id} value={subTopic.id.toString()}>
                      {subTopic.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Content Title *
                </label>
                <input
                  id="title"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter content title"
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
                ) : isEditing ? 'Update Content' : 'Add Content'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">SubTopic Contents List</h3>
        <div className="overflow-x-auto bg-white rounded-lg shadow-sm border">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Content Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  SubTopic
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Skill Training
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Day
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading && subTopicContents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : sortedSubTopicContents.length > 0 ? (
                sortedSubTopicContents.map((content) => (
                  <tr key={content.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {content.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {content.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getSubTopicTitle(content.subtopic)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getSkillTrainingTitle(content.subtopic)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getDayName(content.subtopic)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 space-x-2">
                      <button
                        onClick={() => handleEdit(content)}
                        className="text-blue-600 hover:text-blue-900 mr-4 font-medium"
                        disabled={loading}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(content.id)}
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
                  <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                    No subtopic contents found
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

export default SubTopicContentForm;