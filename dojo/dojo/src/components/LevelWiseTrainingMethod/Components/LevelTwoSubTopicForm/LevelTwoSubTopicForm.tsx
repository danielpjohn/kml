import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface LevelTwoTopic {
  id: number;
  title: string;
  section: number;
}

const LevelTwoSubTopicForm: React.FC = () => {
  const [topics, setTopics] = useState<LevelTwoTopic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/level2-topics/')
      .then(res => setTopics(res.data))
      .catch(err => console.error('Error fetching topics:', err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTopic || !title.trim()) return;

    try {
      await axios.post('http://127.0.0.1:8000/level2-subtopics/', {
        topic: selectedTopic,
        title: title.trim(),
      });
      setSuccessMessage('Sub-topic added successfully!');
      setTitle('');
      setSelectedTopic(null);
    } catch (error) {
      console.error('Error creating sub-topic:', error);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Add SubTopic</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Select Topic</label>
          <select
            value={selectedTopic ?? ''}
            onChange={(e) => setSelectedTopic(Number(e.target.value))}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">-- Select Topic --</option>
            {topics.map(topic => (
              <option key={topic.id} value={topic.id}>
                {topic.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-medium mb-1">SubTopic Title</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter sub-topic title"
            required
          />
        </div>
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Save SubTopic
        </button>
        {successMessage && (
          <p className="text-green-600 mt-2">{successMessage}</p>
        )}
      </form>
    </div>
  );
};

export default LevelTwoSubTopicForm;
