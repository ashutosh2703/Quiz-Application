import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { studentService } from '../services/studentService';
import { Play, Eye, Clock, Award, FileText, LogOut, RotateCcw, RefreshCw } from 'lucide-react';

const Dashboard = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await studentService.getQuizzes();
      setQuizzes(response.data.quizzes);
    } catch (err) {
      alert('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  }, []);

  // Refetch when component mounts or user navigates back
  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes, location.key]);

  const handleQuizAction = (quiz) => {
    if (quiz.attemptStatus === 'IN_PROGRESS') {
      navigate(`/quiz/${quiz._id}/test`);
    } else if (quiz.attemptStatus === 'COMPLETED') {
      navigate(`/quiz/${quiz._id}/report`);
    } else {
      navigate(`/quiz/${quiz._id}/instructions`);
    }
  };

  const getActionButton = (quiz) => {
    if (quiz.attemptStatus === 'IN_PROGRESS') {
      return (
        <button
          onClick={() => handleQuizAction(quiz)}
          className="w-full btn-primary flex items-center justify-center space-x-2"
        >
          <RotateCcw size={18} />
          <span>Resume Quiz</span>
        </button>
      );
    } else if (quiz.attemptStatus === 'COMPLETED') {
      return (
        <button
          onClick={() => handleQuizAction(quiz)}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
        >
          <Eye size={18} />
          <span>View Report</span>
        </button>
      );
    } else {
      return (
        <button
          onClick={() => handleQuizAction(quiz)}
          className="w-full btn-primary flex items-center justify-center space-x-2"
        >
          <Play size={18} />
          <span>Start Quiz</span>
        </button>
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Quiz Portal</h1>
              <p className="text-sm text-gray-600">Welcome, {user?.username}</p>
            </div>
            <button
              onClick={async () => {
                await logout();
                navigate('/login');
              }}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
            >
              <LogOut size={20} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Available Quizzes</h2>
            <p className="text-gray-600 mt-1">Choose a quiz to get started</p>
          </div>
          <button
            onClick={fetchQuizzes}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>

        {quizzes.length === 0 ? (
          <div className="card text-center py-16">
            <FileText size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No quizzes available</h3>
            <p className="text-gray-600">Check back later for new quizzes</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz) => (
              <div
                key={quiz._id}
                className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow overflow-hidden"
              >
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
                  <h3 className="text-xl font-bold mb-2">{quiz.title}</h3>
                  {quiz.attemptStatus === 'COMPLETED' && quiz.score !== null && (
                    <div className="inline-block bg-yellow-400 text-gray-900 px-3 py-1 rounded-full text-sm font-bold shadow">
                      Score: {quiz.score}/{quiz.totalMarks}
                    </div>
                  )}
                </div>

                <div className="p-6 space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center text-gray-700">
                      <FileText size={18} className="mr-3 text-primary-600" />
                      <span className="text-sm">{quiz.questionCount} Questions</span>
                    </div>
                    <div className="flex items-center text-gray-700">
                      <Clock size={18} className="mr-3 text-primary-600" />
                      <span className="text-sm">{quiz.duration} Minutes</span>
                    </div>
                    <div className="flex items-center text-gray-700">
                      <Award size={18} className="mr-3 text-primary-600" />
                      <span className="text-sm">{quiz.totalMarks} Marks</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    {getActionButton(quiz)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
