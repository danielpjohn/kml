import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Operator {
  id: number;
  name: string;
}

interface Line {
  id: number;
  name: string;
}

interface Level {
  id: number;
  name: string;
}

const API_BASE_URL = 'http://127.0.0.1:8000'; // ✅ Change to your actual backend base URL

const EmployeeAssignmentForm: React.FC = () => {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);

  const [selectedOperator, setSelectedOperator] = useState<number | null>(null);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);

  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    axios.get(`${API_BASE_URL}/employees/`)
      .then(res => setOperators(res.data))
      .catch(err => console.error('Failed to fetch operators:', err));

    axios.get(`${API_BASE_URL}/leveltwo-lines/`)
      .then(res => setLines(res.data))
      .catch(err => console.error('Failed to fetch lines:', err));

    axios.get(`${API_BASE_URL}/levels/`)
      .then(res => setLevels(res.data))
      .catch(err => console.error('Failed to fetch levels:', err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOperator || !selectedLine || !selectedLevel) return;

    try {
      await axios.post(`${API_BASE_URL}/employee-assignments/`, {
        operator: selectedOperator,
        line: selectedLine,
        level: selectedLevel,
      });
      setSuccessMessage('Assignment saved successfully!');
      setSelectedOperator(null);
      setSelectedLine(null);
      setSelectedLevel(null);
    } catch (error) {
      console.error('Error submitting assignment:', error);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Assign Operator to Level</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Operator</label>
          <select
            value={selectedOperator ?? ''}
            onChange={(e) => setSelectedOperator(Number(e.target.value))}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">-- Select Operator --</option>
            {operators.map(op => (
              <option key={op.id} value={op.id}>{op.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-medium mb-1">Line</label>
          <select
            value={selectedLine ?? ''}
            onChange={(e) => setSelectedLine(Number(e.target.value))}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">-- Select Line --</option>
            {lines.map(line => (
              <option key={line.id} value={line.id}>{line.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-medium mb-1">Level</label>
          <select
            value={selectedLevel ?? ''}
            onChange={(e) => setSelectedLevel(Number(e.target.value))}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">-- Select Level --</option>
            {levels.map(level => (
              <option key={level.id} value={level.id}>
                {level.name.replace('_', ' ').toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Save Assignment
        </button>

        {successMessage && (
          <p className="text-green-600 mt-2">{successMessage}</p>
        )}
      </form>
    </div>
  );
};

export default EmployeeAssignmentForm;
