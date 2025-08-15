import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Level {
  id: number;
  name: string;
  line: number;
  display_name?: string;
}

const LevelTwoSkillTrainingForm: React.FC = () => {
  const [levels, setLevels] = useState<Level[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/levels/')
      .then(res => setLevels(res.data))
      .catch(err => console.error('Error fetching levels:', err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLevel || !title.trim()) return;

    try {
      await axios.post('http://127.0.0.1:8000/level2-skill-trainings/', {
        level: selectedLevel,
        title: title.trim(),
      });

      setSuccessMessage('Level 2 Skill Training saved successfully!');
      setTitle('');
      setSelectedLevel(null);
    } catch (error) {
      console.error('Error saving level 2 skill training:', error);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Add Level 2 Skill Training</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Select Level</label>
          <select
            value={selectedLevel ?? ''}
            onChange={(e) => setSelectedLevel(Number(e.target.value))}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">-- Select a Level --</option>
            {levels.map(level => (
              <option key={level.id} value={level.id}>
                {level.name.replace('_', ' ').toUpperCase()} (Line {level.line})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-medium mb-1">Training Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter training title"
            required
          />
        </div>
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Submit
        </button>
        {successMessage && (
          <p className="text-green-600 mt-2">{successMessage}</p>
        )}
      </form>
    </div>
  );
};

export default LevelTwoSkillTrainingForm;
