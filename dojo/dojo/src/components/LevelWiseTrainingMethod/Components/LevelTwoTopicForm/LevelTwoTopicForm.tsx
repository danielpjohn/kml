import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface LevelTwoSection {
  id: number;
  title: string;
  skill_training: number;
}

const LevelTwoTopicForm: React.FC = () => {
  const [sections, setSections] = useState<LevelTwoSection[]>([]);
  const [selectedSection, setSelectedSection] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/level2-sections/')
      .then(res => setSections(res.data))
      .catch(err => console.error('Error fetching sections:', err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSection || !title.trim()) return;

    try {
      await axios.post('http://127.0.0.1:8000/level2-topics/', {
        section: selectedSection,
        title: title.trim(),
      });
      setSuccessMessage('Topic added successfully!');
      setTitle('');
      setSelectedSection(null);
    } catch (error) {
      console.error('Error creating topic:', error);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Add Topic</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Select Section</label>
          <select
            value={selectedSection ?? ''}
            onChange={(e) => setSelectedSection(Number(e.target.value))}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">-- Select Section --</option>
            {sections.map(section => (
              <option key={section.id} value={section.id}>
                {section.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-medium mb-1">Topic Title</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter topic title"
            required
          />
        </div>
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Save Topic
        </button>
        {successMessage && (
          <p className="text-green-600 mt-2">{successMessage}</p>
        )}
      </form>
    </div>
  );
};

export default LevelTwoTopicForm;
