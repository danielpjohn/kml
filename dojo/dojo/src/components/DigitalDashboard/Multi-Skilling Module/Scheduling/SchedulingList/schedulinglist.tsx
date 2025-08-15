import { useState, useEffect } from 'react';
import { User, Calendar, Award, AlertTriangle } from 'lucide-react';
import { useSkillFilter } from '../Overview/SkillFilterContext';


const SchedulingList = () => {
  const { 
    filteredEmployees,
    setAllEmployees,
    statusFilter,
    dateFilter
  } = useSkillFilter();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const formatSkillLevel = (level: string | null) => {
    if (!level) return '';
    return level.replace(/_/g, ' ');
  };

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/scheduled-employees-skills/');
        console.log('Response status:', response.status);
        if (!response.ok) {
          throw new Error('Failed to fetch employee data');
        }
        const data = await response.json();
        console.log('Received data:', data);
        setAllEmployees(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmployees();
  }, [setAllEmployees]);

  // Function to format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6 flex items-center justify-center">
        <div className="bg-white p-6 rounded-xl shadow-lg max-w-md text-center">
          <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">Error Loading Data</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl shadow-lg">
              <Award className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
              Skill Allocations
            </h1>
          </div>
          <p className="text-gray-600 ml-14">
            Showing {statusFilter === 'all' ? 'all' : statusFilter} skills {dateFilter !== 'all-time' ? `for ${dateFilter}` : ''}
          </p>
          <p className="text-gray-600 ml-14">Manage and track employee certifications and skill expiration dates</p>
        </div>

        {/* Employee Cards */}
        <div className="space-y-6">
          {filteredEmployees.map((employee) => (
            <div
              key={employee.employee_id}
              className="group bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden"
            >
              {/* Employee Header */}
              <div className="bg-gradient-to-r from-slate-50 to-white border-b border-gray-100 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                      <User className="w-8 h-8 text-white" />
                    </div>

                    {/* Employee Info */}
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-1">{employee.name}</h3>
                      <div className="flex items-center gap-4 mb-1">
                        <p className="text-sm text-gray-500">Card No: {employee.card_no}</p>
                        <span className="text-gray-300">|</span>
                        <p className="text-sm text-gray-500">Pay Code: {employee.pay_code}</p>
                        <span className="text-gray-300">|</span>
                        <p className="text-sm text-gray-500">ID: {employee.employee_id}</p>
                      </div>
                      <div className="flex items-center gap-2 text-sm mb-2">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
                          {employee.department}
                        </span>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-600">{employee.section}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-500">Joined: {formatDate(employee.joining_date)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Skills Section */}
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Award className="w-5 h-5 text-gray-500" />
                  <h4 className="font-semibold text-gray-800">Skills</h4>
                  <div className="flex-1 h-px bg-gradient-to-r from-gray-200 to-transparent ml-2"></div>
                </div>

                {employee.skills?.length ? (
                  <div className="grid gap-4">
                    {employee.skills.map((skill, index) => {
                      // Determine background color based on status
                      let cardBgColor = 'bg-gray-50';
                      let cardBorderColor = 'border-gray-200';

                      if (skill.status) {
                        switch (skill.status.toLowerCase()) {
                          case 'completed':
                            cardBgColor = 'bg-green-50';
                            cardBorderColor = 'border-green-200';
                            break;
                          case 'inprogress':
                            cardBgColor = 'bg-blue-50';
                            cardBorderColor = 'border-blue-200';
                            break;
                          case 'scheduled':
                            cardBgColor = 'bg-yellow-50';
                            cardBorderColor = 'border-yellow-200';
                            break;
                          default:
                            cardBgColor = 'bg-gray-50';
                            cardBorderColor = 'border-gray-200';
                        }
                      }

                      return (
                        <div
                          key={index}
                          className={`relative p-4 rounded-xl border-2 ${cardBorderColor} ${cardBgColor} transition-all duration-200 hover:shadow-md group/skill`}
                        >
                          <div className="flex flex-col gap-4">
                            {/* Skill name and level with status */}
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <span className="font-semibold text-gray-800">
                                {skill.station} ({formatSkillLevel(skill.skill_level)})
                              </span>
                              {skill.status && (
                                <span className={`text-xs px-3 py-1 rounded-full font-medium ${skill.status.toLowerCase() === 'completed' ? 'bg-green-100 text-green-800 border border-green-200' :
                                    skill.status.toLowerCase() === 'inprogress' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                                      skill.status.toLowerCase() === 'scheduled' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                                        'bg-gray-100 text-gray-800 border border-gray-200'
                                  }`}>
                                  {skill.status}
                                </span>
                              )}
                            </div>

                            {/* Dates in a row */}
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-gray-500" />
                              <div className="flex items-center gap-4">
                                <p className="text-xs text-gray-500">Start: {formatDate(skill.start_date)}</p>
                                <span className="text-gray-300">|</span>
                                <p className="text-xs text-gray-500">End: {formatDate(skill.end_date)}</p>
                              </div>
                            </div>

                            {/* Station number */}
                            {skill.station_number !== null && skill.station_number !== undefined && (
                              <div className="flex items-center gap-2">
                                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <p className="text-xs text-gray-600">Station Number: {skill.station_number}</p>
                              </div>
                            )}

                            {/* Notes under dates */}
                            {skill.notes && (
                              <div className="flex items-start gap-2">
                                <svg className="w-4 h-4 text-gray-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                <p className="text-xs text-gray-600">Notes: {skill.notes}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No skills found for this employee
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        {/* Footer */}
        <div className="mt-12 text-center">
          <p className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SchedulingList;