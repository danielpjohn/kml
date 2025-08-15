import React, { useState } from 'react';
import axios from 'axios';

const OperatorForm: React.FC = () => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [dateOfJoining, setDateOfJoining] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code || !dateOfJoining) return;

    try {
      await axios.post('http://127.0.0.1:8000/operators/', {
        name,
        code,
        date_of_joining: dateOfJoining,
      });
      setSuccessMessage('Operator added successfully!');
      setName('');
      setCode('');
      setDateOfJoining('');
    } catch (error) {
      console.error('Error saving operator:', error);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-4">Add Operator</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">Employee Code</label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">Date of Joining</label>
          <input
            type="date"
            value={dateOfJoining}
            onChange={(e) => setDateOfJoining(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2"
            required
          />
        </div>
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Save Operator
        </button>
        {successMessage && <p className="text-green-600 mt-2">{successMessage}</p>}
      </form>
    </div>
  );
};

export default OperatorForm;
