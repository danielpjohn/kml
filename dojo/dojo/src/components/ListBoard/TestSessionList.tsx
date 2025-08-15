import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface TestSession {
  id: number;
  test_name: string;
  key_id: string;
  employee: number;
  employee_name: string;
  level: string;
  skill: number;
  skill_name: string;
  question_paper: number;
  question_paper_name: string;
  created_at: string;
  scheduled_at: string | null;
}

interface SessionGroup {
  question_paper_name: string;
  scheduled_at: string | null;
  formatted_date: string;
  sessions: TestSession[];
}

const TestSessionList = () => {
  const [sessionGroups, setSessionGroups] = useState<SessionGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTestSessions = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/testsessions/');
        if (!response.ok) {
          throw new Error('Failed to fetch test sessions');
        }
        const sessions: TestSession[] = await response.json();

        const groupedMap = sessions.reduce((acc, session) => {
          const key = `${session.question_paper_name}-${session.scheduled_at}`;
          if (!acc[key]) {
            acc[key] = {
              question_paper_name: session.question_paper_name,
              scheduled_at: session.scheduled_at,
              formatted_date: session.scheduled_at
                ? new Date(session.scheduled_at).toLocaleString()
                : 'No schedule',
              sessions: []
            };
          }
          acc[key].sessions.push(session);
          return acc;
        }, {} as Record<string, SessionGroup>);

        const groupedSessions = Object.values(groupedMap).sort((a, b) => {
          if (a.scheduled_at && b.scheduled_at) {
            return new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime();
          }
          return a.scheduled_at ? -1 : 1;
        });

        setSessionGroups(groupedSessions);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchTestSessions();
  }, []);

  const handleStartTest = (session: TestSession) => {
    // Validate session data before navigation
    if (!session.question_paper) {
      console.error('No question paper associated with this test:', session);
      alert('No question paper associated with this test');
      return;
    }

    // Log for debugging
    console.log('Navigating to QuizInstructions with session:', session);

    // Navigate with properly structured session data
    navigate('/quiz-instructions', {
      state: {
        sessionData: {
          id: session.id,
          key_id: session.key_id,
          question_paper: session.question_paper,
          question_paper_name: session.question_paper_name,
          employee: session.employee,
          employee_name: session.employee_name,
          test_name: session.test_name,
          skill: session.skill,
          skill_name: session.skill_name,
          level: session.level
        }
      }
    });
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>;
  }

  if (error) {
    return <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
      <strong className="font-bold">Error:</strong>
      <span className="block sm:inline"> {error}</span>
    </div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Test Sessions</h2>

      {sessionGroups.length === 0 ? (
        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded">
          No test sessions found.
        </div>
      ) : (
        <div className="space-y-6">
          {sessionGroups.map((group, groupIndex) => (
            <div key={groupIndex} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                  <div className="mb-2 sm:mb-0">
                    <h3 className="text-lg font-semibold text-gray-800">{group.question_paper_name}</h3>
                    <p className="text-sm text-gray-600">
                      {group.scheduled_at ? `Scheduled: ${group.formatted_date}` : 'No schedule'}
                    </p>
                  </div>
                  <button
                    onClick={() => handleStartTest(group.sessions[0])}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Start Test
                  </button>
                </div>
              </div>

              <div className="divide-y divide-gray-200">
                {group.sessions.map((session, sessionIndex) => (
                  <div key={sessionIndex} className="p-4">
                    <details className="group">
                      <summary className="flex justify-between items-center cursor-pointer list-none">
                        <span className="font-medium text-gray-700">
                          {session.skill_name} <span className="text-gray-500">({session.test_name})</span>
                        </span>
                        <span className="transition-transform group-open:rotate-180">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </span>
                      </summary>
                      <div className="mt-2 pl-2">
                        <ul className="space-y-1 text-sm text-gray-600">
                          <li><strong>Employee:</strong> {session.employee_name}</li>
                          <li><strong>Level:</strong> {session.level}</li>
                          <li><strong>Skill:</strong> {session.skill_name}</li>
                          <li><strong>Question Paper:</strong> {session.question_paper_name} (ID: {session.question_paper})</li>
                          <li><strong>Created at:</strong> {new Date(session.created_at).toLocaleString()}</li>
                          {session.scheduled_at && (
                            <li><strong>Scheduled at:</strong> {new Date(session.scheduled_at).toLocaleString()}</li>
                          )}
                        </ul>
                      </div>
                    </details>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TestSessionList;