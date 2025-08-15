import React, { useState, useEffect } from 'react';
import { Upload, CheckCircle, XCircle, Plus, Trash2, AlertCircle } from 'lucide-react';

interface MCQQuestion {
  id: number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
}

interface OperatorTestsViewerProps {
  subcontentId: number | null;
}

const OperatorTestsViewer: React.FC<OperatorTestsViewerProps> = ({ subcontentId }) => {
  const [activeTab, setActiveTab] = useState<'quiz' | 'upload'>('quiz');
  const [questions, setQuestions] = useState<MCQQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState<number[]>([]);
  const [isShowingFinalResult, setIsShowingFinalResult] = useState(false);


  console.log(  'subcontentId',subcontentId)
  // API base URL - adjust this to match your Django server
  const API_BASE_URL = 'http://localhost:8000'; // Change this to your actual API URL

  // Upload form state
  const [newQuestion, setNewQuestion] = useState<Omit<MCQQuestion, 'id'>>({
    question: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_answer: ''
  });

  // Fetch questions on component mount or when subcontentId changes
  useEffect(() => {
    if (subcontentId) {
      fetchQuestions();
    }
  }, [subcontentId]);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`${API_BASE_URL}/subtopic/${subcontentId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setQuestions(data.results || data); // Handle both paginated and non-paginated responses
    } catch (err) {
      setError('Failed to fetch questions. Please check your connection.');
      console.error('Error fetching questions:', err);
      // Keep existing questions if fetch fails
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (answer: string) => {
    if (answeredQuestions.includes(currentQuestionIndex)) return;
    
    setSelectedAnswer(answer);
    setShowResult(true);
    
    if (answer === questions[currentQuestionIndex].correct_answer) {
      setScore(score + 1);
    }
    
    const newAnsweredQuestions = [...answeredQuestions, currentQuestionIndex];
    setAnsweredQuestions(newAnsweredQuestions);
    
    // Check if this is the last question
    const isLastQuestion = currentQuestionIndex === questions.length - 1;
    
    if (isLastQuestion) {
      // For the last question, wait 10 seconds before showing final result
      setIsShowingFinalResult(true);
      setTimeout(() => {
        setIsShowingFinalResult(false);
        // The quiz complete state will be handled by the isQuizComplete computed value
      }, 10000);
    } else {
      // For other questions, proceed normally after 2 seconds
      setTimeout(() => {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setSelectedAnswer('');
        setShowResult(false);
      }, 2000);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer('');
    setShowResult(false);
    setScore(0);
    setAnsweredQuestions([]);
    setIsShowingFinalResult(false);
  };

  const handleAddQuestion = async () => {
    if (!newQuestion.question || !newQuestion.option_a || !newQuestion.option_b || 
        !newQuestion.option_c || !newQuestion.option_d || !newQuestion.correct_answer) {
      setError('Please fill all fields');
      return;
    }

    const options = [newQuestion.option_a, newQuestion.option_b, newQuestion.option_c, newQuestion.option_d];
    if (!options.includes(newQuestion.correct_answer)) {
      setError('Correct answer must match one of the options');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const questionData = {
        ...newQuestion,
        subtopic_content: subcontentId
      };

      const response = await fetch(`${API_BASE_URL}/mcqquestions/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Add authentication headers if needed
          // 'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(questionData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || Object.values(errorData)[0] || 'Failed to add question');
      }

      const addedQuestion = await response.json();
      setQuestions([...questions, addedQuestion]);
      setNewQuestion({
        question: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_answer: ''
      });
      
      // Show success message
      setError('');
    } catch (err: any) {
      setError(err.message || 'Failed to add question. Please try again.');
      console.error('Error adding question:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuestion = async (id: number) => {
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch(`${API_BASE_URL}/mcqquestions/${id}/`, {
        method: 'DELETE',
        headers: {
          // Add authentication headers if needed
          // 'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete question');
      }

      setQuestions(questions.filter(q => q.id !== id));
      if (currentQuestionIndex >= questions.length - 1) {
        setCurrentQuestionIndex(Math.max(0, questions.length - 2));
      }
    } catch (err) {
      setError('Failed to delete question. Please try again.');
      console.error('Error deleting question:', err);
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = questions[currentQuestionIndex];
  const isQuizComplete = answeredQuestions.length === questions.length && !isShowingFinalResult;

  return (
    <div className=" ">
      <div className="mx-auto p-2">
        

        {/* Tab Navigation */}
       <div className="flex justify-end mb-4">
          <div className="bg-white rounded-lg  shadow-lg">
            <button
              onClick={() => setActiveTab('quiz')}
              className={`px-6 py-3 rounded-md font-medium transition-all duration-200 ${
                activeTab === 'quiz'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-gray-600 hover:text-blue-500'
              }`}
            >
              Take Quiz
            </button>
            <button
              onClick={() => setActiveTab('upload')}
              className={`px-6 py-3 rounded-md font-medium transition-all duration-200 ${
                activeTab === 'upload'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-gray-600 hover:text-blue-500'
              }`}
            >
              Manage Questions
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 text-red-500 mr-2 flex-shrink-0" />
            <span className="text-red-700">{error}</span>
            <button 
              onClick={() => setError('')}
              className="ml-auto text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        )}

        {/* Loading Indicator */}
        {loading && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-center">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500 mr-2"></div>
            <span className="text-blue-700">Loading...</span>
          </div>
        )}

        {/* Quiz Tab */}
        {activeTab === 'quiz' && (
          <div className="bg-white rounded-xl shadow-xl p-8">
            {questions.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No questions available. Add some questions first!</p>
              </div>
            ) : isQuizComplete ? (
              <div className="text-center py-12">
                <div className="mb-6">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">Quiz Complete!</h2>
                  <p className="text-xl text-gray-600">
                    Your Score: {score}/{questions.length} ({Math.round((score/questions.length) * 100)}%)
                  </p>
                </div>
                <button
                  onClick={resetQuiz}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  Retake Quiz
                </button>
              </div>
            ) : (
              <div>
                {/* Progress Bar */}
                <div className="mb-6">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
                    <span>Score: {score}/{answeredQuestions.length}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Show waiting message for final result */}
                {isShowingFinalResult && (
                  <div className="text-center py-8 mb-6">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-lg text-gray-600">Calculating your final score...</p>
                    <p className="text-sm text-gray-500 mt-2">Please wait a moment</p>
                  </div>
                )}

                {/* Question */}
                <div className="mb-8">
                  <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                    {currentQuestion?.question}
                  </h2>

                  <div className="space-y-3">
                    {currentQuestion && [
                      { key: 'A', value: currentQuestion.option_a },
                      { key: 'B', value: currentQuestion.option_b },
                      { key: 'C', value: currentQuestion.option_c },
                      { key: 'D', value: currentQuestion.option_d }
                    ].map((option) => {
                      const isSelected = selectedAnswer === option.value;
                      const isCorrect = option.value === currentQuestion.correct_answer;
                      const isAnswered = answeredQuestions.includes(currentQuestionIndex);
                      
                      let buttonClass = "w-full text-left p-4 rounded-lg border-2 transition-all duration-200 ";
                      
                      if (isAnswered) {
                        if (isCorrect) {
                          buttonClass += "border-green-500 bg-green-50 text-green-800";
                        } else if (isSelected && !isCorrect) {
                          buttonClass += "border-red-500 bg-red-50 text-red-800";
                        } else {
                          buttonClass += "border-gray-200 bg-gray-50 text-gray-600";
                        }
                      } else {
                        buttonClass += "border-gray-300 hover:border-blue-400 hover:bg-blue-50 cursor-pointer";
                      }

                      return (
                        <button
                          key={option.key}
                          onClick={() => handleAnswerSelect(option.value)}
                          disabled={isAnswered || isShowingFinalResult}
                          className={buttonClass}
                        >
                          <div className="flex items-center">
                            <span className="font-semibold mr-3 text-sm bg-gray-200 rounded-full w-6 h-6 flex items-center justify-center">
                              {option.key}
                            </span>
                            <span>{option.value}</span>
                            {isAnswered && isCorrect && (
                              <CheckCircle className="w-5 h-5 text-green-500 ml-auto" />
                            )}
                            {isAnswered && isSelected && !isCorrect && (
                              <XCircle className="w-5 h-5 text-red-500 ml-auto" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {showResult && !isShowingFinalResult && (
                    <div className="mt-6 p-4 rounded-lg">
                      {selectedAnswer === currentQuestion.correct_answer ? (
                        <div className="flex items-center text-green-600">
                          <CheckCircle className="w-5 h-5 mr-2" />
                          <span className="font-medium">Correct!</span>
                        </div>
                      ) : (
                        <div className="flex items-center text-red-600">
                          <XCircle className="w-5 h-5 mr-2" />
                          <span className="font-medium">
                            Wrong! The correct answer is: {currentQuestion.correct_answer}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Upload Tab */}
        {activeTab === 'upload' && (
          <div className="space-y-8">
            {/* Add New Question Form */}
            <div className="bg-white rounded-xl shadow-xl p-8">
              <div className="flex items-center mb-6">
                <Plus className="w-6 h-6 text-blue-500 mr-2" />
                <h2 className="text-2xl font-bold text-gray-800">Add New Question</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Question</label>
                  <textarea
                    value={newQuestion.question}
                    onChange={(e) => setNewQuestion({...newQuestion, question: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Enter your question here..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Option A</label>
                    <input
                      type="text"
                      value={newQuestion.option_a}
                      onChange={(e) => setNewQuestion({...newQuestion, option_a: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Option A"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Option B</label>
                    <input
                      type="text"
                      value={newQuestion.option_b}
                      onChange={(e) => setNewQuestion({...newQuestion, option_b: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Option B"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Option C</label>
                    <input
                      type="text"
                      value={newQuestion.option_c}
                      onChange={(e) => setNewQuestion({...newQuestion, option_c: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Option C"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Option D</label>
                    <input
                      type="text"
                      value={newQuestion.option_d}
                      onChange={(e) => setNewQuestion({...newQuestion, option_d: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Option D"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Correct Answer</label>
                  <input
                    type="text"
                    value={newQuestion.correct_answer}
                    onChange={(e) => setNewQuestion({...newQuestion, correct_answer: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter the exact text of the correct option"
                  />
                </div>

                <button
                  onClick={handleAddQuestion}
                  disabled={loading}
                  className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 disabled:cursor-not-allowed text-white py-3 px-6 rounded-lg font-medium transition-colors flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Adding...
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5 mr-2" />
                      Add Question
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Existing Questions */}
            <div className="bg-white rounded-xl shadow-xl p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Existing Questions ({questions.length})</h2>
                <button
                  onClick={fetchQuestions}
                  disabled={loading}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 text-gray-700 rounded-lg font-medium transition-colors flex items-center"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-500 mr-2"></div>
                  ) : (
                    '↻'
                  )}
                  Refresh
                </button>
              </div>

              {questions.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No questions added yet.</p>
              ) : (
                <div className="space-y-4">
                  {questions.map((question, index) => (
                    <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-medium text-gray-800 flex-1 mr-4">
                          {index + 1}. {question.question}
                        </h3>
                        <button
                          onClick={() => handleDeleteQuestion(question.id)}
                          disabled={loading}
                          className="text-red-500 hover:text-red-700 disabled:text-red-300 disabled:cursor-not-allowed transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                        <div>A: {question.option_a}</div>
                        <div>B: {question.option_b}</div>
                        <div>C: {question.option_c}</div>
                        <div>D: {question.option_d}</div>
                      </div>
                      <div className="mt-2 text-sm">
                        <span className="font-medium text-green-600">Correct: {question.correct_answer}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OperatorTestsViewer;