import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface SkillTraining {
  id: number;
  title: string;
}

const LevelTwoSectionForm: React.FC = () => {
  const [skillTrainings, setSkillTrainings] = useState<SkillTraining[]>([]);
  const [selectedTraining, setSelectedTraining] = useState<number | null>(null);
  const [sectionTitle, setSectionTitle] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/level2-skill-trainings/')
      .then(res => setSkillTrainings(res.data))
      .catch(err => console.error('Error fetching skill trainings:', err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTraining || !sectionTitle.trim()) return;

    try {
      await axios.post('http://127.0.0.1:8000/level2-sections/', {
        skill_training: selectedTraining,
        title: sectionTitle.trim(),
      });

      setSuccessMessage('Section saved successfully!');
      setSectionTitle('');
      setSelectedTraining(null);
    } catch (error) {
      console.error('Error saving section:', error);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Add Section to Level 2 Training</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Select Skill Training</label>
          <select
            value={selectedTraining ?? ''}
            onChange={(e) => setSelectedTraining(Number(e.target.value))}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">-- Select Skill Training --</option>
            {skillTrainings.map(training => (
              <option key={training.id} value={training.id}>
                {training.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-medium mb-1">Section Title</label>
          <input
            type="text"
            value={sectionTitle}
            onChange={(e) => setSectionTitle(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter section title"
            required
          />
        </div>
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Save Section
        </button>
        {successMessage && (
          <p className="text-green-600 mt-2">{successMessage}</p>
        )}
      </form>
    </div>
  );
};

export default LevelTwoSectionForm;
