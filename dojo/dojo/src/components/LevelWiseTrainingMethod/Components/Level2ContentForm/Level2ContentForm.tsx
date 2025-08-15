import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Unit {
  id: number;
  content: string;
  day: number;
  topic: number;
  subtopic: number | null;
}

interface SubTopic {
  id: number;
  title: string;
  topic: number;
  leveltwo_units: Unit[];
}

interface Topic {
  id: number;
  title: string;
  section: number;
  leveltwo_units: Unit[];
  leveltwo_subtopics: SubTopic[];
}

const LevelTwoUnitContentForm: React.FC = () => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [selectedSubTopicId, setSelectedSubTopicId] = useState<number | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
  const [description, setDescription] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/level2-topics/')
      .then(res => setTopics(res.data))
      .catch(err => console.error('Error fetching topics:', err));
  }, []);

  const selectedTopic = topics.find(t => t.id === selectedTopicId);
  const subtopics = selectedTopic?.leveltwo_subtopics || [];

  const units = (() => {
    if (!selectedTopic) return [];
    if (subtopics.length === 0) {
      return selectedTopic.leveltwo_units.filter(u => u.subtopic === null);
    } else if (selectedSubTopicId !== null) {
      const sub = subtopics.find(s => s.id === selectedSubTopicId);
      return sub?.leveltwo_units || [];
    }
    return [];
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUnitId || !description.trim()) return;

    try {
      await axios.post('http://127.0.0.1:8000/level2-subunits/', {
        unit: selectedUnitId,
        title: description.trim(),
      });
      setSuccessMessage('Content saved successfully!');
      setDescription('');
      setSelectedTopicId(null);
      setSelectedSubTopicId(null);
      setSelectedUnitId(null);
    } catch (error) {
      console.error('Error saving content:', error);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 border rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Add Level 2 Unit Content</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Topic Selector */}
        <div>
          <label className="block font-medium mb-1">Select Topic</label>
          <select
            value={selectedTopicId ?? ''}
            onChange={(e) => {
              const value = Number(e.target.value);
              setSelectedTopicId(value);
              setSelectedSubTopicId(null);
              setSelectedUnitId(null);
            }}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">-- Select Topic --</option>
            {topics.map(topic => (
              <option key={topic.id} value={topic.id}>{topic.title}</option>
            ))}
          </select>
        </div>

        {/* SubTopic Selector (if applicable) */}
        {subtopics.length > 0 && (
          <div>
            <label className="block font-medium mb-1">Select SubTopic</label>
            <select
              value={selectedSubTopicId ?? ''}
              onChange={(e) => {
                setSelectedSubTopicId(Number(e.target.value));
                setSelectedUnitId(null);
              }}
              className="w-full border rounded px-3 py-2"
              required
            >
              <option value="">-- Select SubTopic --</option>
              {subtopics.map(sub => (
                <option key={sub.id} value={sub.id}>{sub.title}</option>
              ))}
            </select>
          </div>
        )}

        {/* Unit Selector */}
        <div>
          <label className="block font-medium mb-1">Select Unit</label>
          <select
            value={selectedUnitId ?? ''}
            onChange={(e) => setSelectedUnitId(Number(e.target.value))}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">-- Select Unit --</option>
            {units.map(unit => (
              <option key={unit.id} value={unit.id}>
                {unit.content} (Day {unit.day})
              </option>
            ))}
          </select>
        </div>

        {/* Description Field */}
        <div>
          <label className="block font-medium mb-1">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter content title or description"
            required
          />
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Save
        </button>

        {successMessage && <p className="text-green-600 mt-3">{successMessage}</p>}
      </form>
    </div>
  );
};

export default LevelTwoUnitContentForm;
