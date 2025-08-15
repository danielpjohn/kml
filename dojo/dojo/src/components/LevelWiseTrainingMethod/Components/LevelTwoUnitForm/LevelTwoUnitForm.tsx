import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface LevelTwoTopic {
  id: number;
  title: string;
}

interface LevelTwoSubTopic {
  id: number;
  title: string;
}

interface Day {
  id: number;
  day: string;
}

const LevelTwoUnitForm: React.FC = () => {
  const [topics, setTopics] = useState<LevelTwoTopic[]>([]);
  const [subtopics, setSubtopics] = useState<LevelTwoSubTopic[]>([]);
  const [days, setDays] = useState<Day[]>([]);

  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);
  const [selectedSubTopic, setSelectedSubTopic] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [content, setContent] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/level2-topics/').then(res => setTopics(res.data));
    axios.get('http://127.0.0.1:8000/level2-subtopics/').then(res => setSubtopics(res.data));
    axios.get('http://127.0.0.1:8000/days/').then(res => setDays(res.data));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTopic && !selectedSubTopic) return alert("Select at least a Topic or a Subtopic");
    if (!selectedDay || !content.trim()) return;

    try {
      await axios.post('http://127.0.0.1:8000/level2-units/', {
        topic: selectedTopic,
        subtopic: selectedSubTopic,
        day: selectedDay,
        content: content.trim(),
      });
      setSuccessMessage('Level Two Unit created successfully!');
      setSelectedTopic(null);
      setSelectedSubTopic(null);
      setSelectedDay(null);
      setContent('');
    } catch (error) {
      console.error('Error creating unit:', error);
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-10 p-6 border rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Create Level 2 Unit</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Select Topic (optional)</label>
          <select
            value={selectedTopic ?? ''}
            onChange={(e) => setSelectedTopic(Number(e.target.value) || null)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="">-- Select Topic --</option>
            {topics.map(topic => (
              <option key={topic.id} value={topic.id}>{topic.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-medium mb-1">Select SubTopic (optional)</label>
          <select
            value={selectedSubTopic ?? ''}
            onChange={(e) => setSelectedSubTopic(Number(e.target.value) || null)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="">-- Select SubTopic --</option>
            {subtopics.map(sub => (
              <option key={sub.id} value={sub.id}>{sub.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-medium mb-1">Select Day</label>
          <select
            value={selectedDay ?? ''}
            onChange={(e) => setSelectedDay(Number(e.target.value))}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">-- Select Day --</option>
            {days.map(day => (
              <option key={day.id} value={day.id}>{day.day}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-medium mb-1">Content</label>
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter content"
            required
          />
        </div>
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Save Unit
        </button>
        {successMessage && (
          <p className="text-green-600 mt-2">{successMessage}</p>
        )}
      </form>
    </div>
  );
};

export default LevelTwoUnitForm;
