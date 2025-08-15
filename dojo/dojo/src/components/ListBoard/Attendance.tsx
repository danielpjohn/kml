import { useState, useEffect } from 'react';
import axios from 'axios';

interface Employee {
  id: number;
  name: string;
}

interface TestSession {
  id: number;
  employee: number;
  employee_name: string;
  created_at: string;
}

const AttendanceSheet = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [testSessions, setTestSessions] = useState<TestSession[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7));
  const [selectedLevel, setSelectedLevel] = useState<string>('1');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const levels = ['1', '2', '3', '4'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`http://127.0.0.1:8000/testsessions/?level=Level ${selectedLevel}`);
        
        const uniqueEmployees = response.data.reduce((acc: Employee[], session: any) => {
          if (!acc.some(e => e.id === session.employee)) {
            acc.push({
              id: session.employee,
              name: session.employee_name
            });
          }
          return acc;
        }, [] as Employee[]);
        
        setEmployees(uniqueEmployees);
        setTestSessions(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch data');
        setLoading(false);
        console.error(err);
      }
    };

    fetchData();
  }, [selectedMonth, selectedLevel]);

  const getDaysInMonth = () => {
    const [year, month] = selectedMonth.split('-').map(Number);
    return new Date(year, month, 0).getDate();
  };

  const renderHeader = () => {
    const daysInMonth = getDaysInMonth();
    return (
      <tr className="bg-gray-100">
        <th className="p-3 text-left font-semibold text-gray-700 sticky left-0 bg-gray-100 z-10 min-w-[180px]">
          Employee Name
        </th>
        {Array.from({ length: daysInMonth }, (_, i) => (
          <th 
            key={`header-${i + 1}`} 
            className="p-2 font-medium text-gray-600 text-center border-l border-gray-200"
          >
            {i + 1}
          </th>
        ))}
      </tr>
    );
  };

  const renderEmployeeRow = (employee: Employee) => {
    const daysInMonth = getDaysInMonth();
    return (
      <tr 
        key={`employee-${employee.id}`} 
        className="hover:bg-gray-50 even:bg-gray-50"
      >
        <td className="p-3 font-medium text-gray-800 sticky left-0 bg-white min-w-[180px]">
          {employee.name}
        </td>
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const dateStr = `${selectedMonth}-${day.toString().padStart(2, '0')}`;
          const hasTest = testSessions.some(
            session => session.employee === employee.id && 
                     new Date(session.created_at).toISOString().slice(0, 10) === dateStr
          );

          return (
            <td 
              key={`day-${employee.id}-${day}`} 
              className="p-2 text-center border-l border-gray-100"
            >
              {hasTest ? (
                <div className="w-6 h-6 mx-auto rounded-full bg-green-100 flex items-center justify-center">
                  <span className="text-green-600 font-bold">✓</span>
                </div>
              ) : (
                <div className="w-6 h-6 mx-auto rounded-full bg-gray-50"></div>
              )}
            </td>
          );
        })}
      </tr>
    );
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
  );

  if (error) return (
    <div className="p-6 bg-red-50 rounded-lg border border-red-200 text-red-600">
      {error}
    </div>
  );

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm">
      <div className="flex flex-col space-y-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-800">Test Session Attendance</h1>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="month" className="block text-sm font-medium text-gray-700 mb-1">
                Month
              </label>
              <select
                id="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {months.map((month, index) => {
                  const year = new Date().getFullYear();
                  const monthValue = (index + 1).toString().padStart(2, '0');
                  return (
                    <option key={`month-${month}`} value={`${year}-${monthValue}`}>
                      {month} {year}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="flex-1">
              <label htmlFor="level" className="block text-sm font-medium text-gray-700 mb-1">
                Level
              </label>
              <select
                id="level"
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {levels.map(level => (
                  <option key={`level-${level}`} value={level}>Level {level}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>{renderHeader()}</thead>
              <tbody className="divide-y divide-gray-200">
                {employees.map(employee => renderEmployeeRow(employee))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center">
              <span className="text-green-600 text-xs">✓</span>
            </div>
            <span>Test taken</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded-full bg-gray-50"></div>
            <span>No test</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceSheet;