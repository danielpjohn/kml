import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

interface SessionData {
  id: number;
  key_id: string;
  question_paper: number;
  question_paper_name: string;
  employee: number;
  employee_name: string;
  test_name: string;
  skill: number;
  skill_name: string;
  level: string;
}

const QuizInstructions = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const sessionData = location.state?.sessionData as SessionData;

  // Enhanced logging for debugging
  console.log('QuizInstructions - Full debugging info:', {
    'location.state': location.state,
    'sessionData': sessionData,
    'questionPaper': sessionData?.question_paper,
    'hasQuestionPaper': !!sessionData?.question_paper,
    'sessionDataKeys': sessionData ? Object.keys(sessionData) : 'No sessionData'
  });

  useEffect(() => {
    // Check if we have session data and question paper
    if (!sessionData) {
      console.error('No sessionData found in location.state:', location.state);
      alert('Session data is missing. Redirecting to test sessions.');
      navigate('/test-sessions', { replace: true });
      return;
    }

    if (!sessionData.question_paper) {
      console.error('No question paper ID found in sessionData:', sessionData);
      alert('Question paper is missing. Redirecting to test sessions.');
      navigate('/test-sessions', { replace: true });
      return;
    }

    console.log('Session validation passed. Question Paper ID:', sessionData.question_paper);
  }, [sessionData, navigate, location.state]);

  // Show loading while redirecting if data is invalid
  if (!sessionData || !sessionData.question_paper) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Loading test instructions...</p>
        </div>
      </div>
    );
  }

  const handleBeginTest = () => {
    console.log('Beginning test with data:', {
      sessionId: sessionData.id,
      keyId: sessionData.key_id,
      questionPaperId: sessionData.question_paper,
      employeeId: sessionData.employee
    });

    navigate('/remote', {
      state: {
        paperId: sessionData.question_paper, 
        sessionId: sessionData.id,
        keyId: sessionData.key_id,
        employeeId: sessionData.employee
      }
    });
  };
7
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Test Instructions</h1>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">{sessionData.test_name}</h2>

        {/* Debug info - remove in production */}
        <div className="bg-gray-100 p-3 rounded mb-4 text-sm">
          <strong>Debug Info:</strong> Question Paper ID: {sessionData.question_paper}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <p className="font-medium">Question Paper:</p>
            <p>{sessionData.question_paper_name} (ID: {sessionData.question_paper})</p>
          </div>
          <div>
            <p className="font-medium">Employee:</p>
            <p>{sessionData.employee_name}</p>
          </div>
          <div>
            <p className="font-medium">Skill:</p>
            <p>{sessionData.skill_name} ({sessionData.level})</p>
          </div>
        </div>

        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
          <h3 className="font-bold text-lg mb-2">Important Instructions</h3>
          <ul className="list-disc pl-5 space-y-2">
            <li>The test contains 20 multiple choice questions</li>
            <li>You will have 30 minutes to complete the test</li>
            <li>Questions will be presented one at a time</li>
            <li>You cannot go back to previous questions</li>
            <li>Do not refresh the page during the test</li>
            <li>Ensure you have a stable internet connection</li>
          </ul>
        </div>

        <div className="flex justify-center">
          <button
            onClick={handleBeginTest}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-lg font-medium"
          >
            Begin Test Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizInstructions;