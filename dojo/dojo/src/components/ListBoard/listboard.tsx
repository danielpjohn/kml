// src/components/ListBoard.tsx
import { useState, useEffect } from 'react'
import axios from 'axios'

interface Score {
  passed: boolean
  skill: {
    id: number
    skill: string
  }
  test_name?: string
  percentage?: number
  marks?: number
  created_at?: string
}

interface TraineeInfo {
  traineeId: string
  station: string
  line: string
  training_status: string
}

interface EmployeeData {
  employee_id: number
  employee_name: string
  department?: string
  test_name?: string
  scores: Score[]
  trainee_info?: TraineeInfo | null
}

const ListBoard = () => {
  const [selectedLevel, setSelectedLevel] = useState<'Level 1' | 'Level 2' | 'Level 3'>('Level 1')
  const [employees, setEmployees] = useState<EmployeeData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

 useEffect(() => {
  const fetchData = async () => {
    try {
      setLoading(true);
      let url = '';

      if (selectedLevel === 'Level 1') {
        url = 'http://127.0.0.1:8000/employees/level-one/';
      } else if (selectedLevel === 'Level 2') {
        url = 'http://127.0.0.1:8000/grouped-scores/';
      } else {
        url = 'http://127.0.0.1:8000/grouped-scores-level-three/';
      }

      const response = await axios.get(url);
      console.log('Raw response data:', response.data); 

      if (selectedLevel === 'Level 1') {
        const transformedData = response.data.map((item: any) => ({
          employee_id: item.employee.id,
          employee_name: item.employee.name,
          department: item.employee.department,
          test_name: item.test_name,
          scores: [{
            passed: item.passed,
            skill: { id: 0, skill: item.test_name || 'Test' },
            test_name: item.test_name,
            marks: item.marks,
            percentage: item.percentage,
            created_at: item.created_at
          }],
          trainee_info: null
        }));

        console.log('Transformed Level 1 Data:', transformedData); 
        setEmployees(transformedData);
      } else {
        console.log('Grouped scores data:', response.data); 
        setEmployees(response.data);
      }

      setError(null);
    } catch (err) {
      setError('Failed to fetch data. Please try again.');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  fetchData();
}, [selectedLevel]);

  const getPassedCount = (scores: Score[]) => {
    return scores.filter(score => score.passed).length
  }

  const getTotalTests = (scores: Score[]) => {
    return scores.length
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Employee List Board</h1>
        
        <div className="relative">
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value as 'Level 1' | 'Level 2' | 'Level 3')}
            className="block appearance-none bg-white border border-gray-300 text-gray-700 py-2 px-4 pr-8 rounded leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="Level 1">Level 1</option>
            <option value="Level 2">Level 2</option>
            <option value="Level 3">Level 3</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
            </svg>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : error ? (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Error!</strong>
          <span className="block sm:inline"> {error}</span>
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee Name</th>
                {selectedLevel === 'Level 1' ? (
                  <>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Test Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                  </>
                ) : (
                  <>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trainee ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Station</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">OJT Status</th>
                  </>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Passed Tests</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Tests</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {employees.map((employee) => (
                <tr key={employee.employee_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{employee.employee_name}</td>
                  
                  {selectedLevel === 'Level 1' ? (
                    <>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {employee.test_name || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {employee.department || 'N/A'}
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {employee.trainee_info?.traineeId || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {employee.trainee_info?.station || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                         {employee.trainee_info?.training_status || 'N/A'}
                      </td>
                    </>
                  )}
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className="text-green-600 font-medium">{getPassedCount(employee.scores)}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {getTotalTests(employee.scores)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default ListBoard