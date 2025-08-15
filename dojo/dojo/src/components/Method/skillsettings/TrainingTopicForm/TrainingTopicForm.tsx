import React, { useState } from 'react';
import axios from 'axios';

const TrainingTopicForm: React.FC = () => {
  const [topicName, setTopicName] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicName.trim()) return;

    try {
      await axios.post('http://127.0.0.1:8000/training-topics/', {
        name: topicName.trim(),
      });
      setSuccessMessage('Training topic added successfully!');
      setTopicName('');
    } catch (error) {
      console.error('Error adding topic:', error);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded shadow">
      <h2 className="text-xl font-bold mb-4">Add Training Topic</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Topic Name</label>
          <input
            type="text"
            value={topicName}
            onChange={(e) => setTopicName(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter training topic name"
            required
          />
        </div>
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Save Topic
        </button>
        {successMessage && <p className="text-green-600 mt-2">{successMessage}</p>}
      </form>
    </div>
  );
};

export default TrainingTopicForm;
