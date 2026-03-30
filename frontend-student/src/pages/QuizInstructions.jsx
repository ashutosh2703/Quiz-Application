import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { studentService } from '../services/studentService';
import { Clock, FileText, Award, AlertCircle, Play } from 'lucide-react';

const QuizInstructions = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizDetails();
  }, [id]);

  const fetchQuizDetails = async () => {
    try {
      const response = await studentService.getQuizzes();
      const quizData = response.data.quizzes.find((q) => q._id === id);
      setQuiz(quizData);
    } catch (err) {
      alert('Failed to load quiz details');
    } finally {
      setLoading(false);
    }
  };

  const handleStart = () => {
    navigate(`/quiz/${id}/test`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-primary-600 to-purple-600 p-8 text-white">
            <h1 className="text-3xl font-bold mb-2">{quiz?.title}</h1>
            <p className="text-primary-100">Read the instructions carefully before starting</p>
          </div>

          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center justify-center text-blue-600 mb-2">
                  <FileText size={32} />
                </div>
                <p className="text-center text-sm text-gray-600">Questions</p>
                <p className="text-center text-2xl font-bold text-gray-900">{quiz?.questionCount}</p>
              </div>

              <div className="bg-purple-50 rounded-lg p-4">
                <div className="flex items-center justify-center text-purple-600 mb-2">
                  <Clock size={32} />
                </div>
                <p className="text-center text-sm text-gray-600">Duration</p>
                <p className="text-center text-2xl font-bold text-gray-900">{quiz?.duration} min</p>
              </div>

              <div className="bg-pink-50 rounded-lg p-4">
                <div className="flex items-center justify-center text-pink-600 mb-2">
                  <Award size={32} />
                </div>
                <p className="text-center text-sm text-gray-600">Total Marks</p>
                <p className="text-center text-2xl font-bold text-gray-900">{quiz?.totalMarks}</p>
              </div>
            </div>

            <div className="space-y-6 mb-8">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <AlertCircle className="mr-2 text-primary-600" size={24} />
                  Instructions
                </h2>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start">
                    <span className="bg-primary-100 text-primary-700 font-bold rounded-full w-6 h-6 flex items-center justify-center mr-3 flex-shrink-0 text-sm">
                      1
                    </span>
                    <span>The quiz contains {quiz?.questionCount} multiple-choice questions.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-primary-100 text-primary-700 font-bold rounded-full w-6 h-6 flex items-center justify-center mr-3 flex-shrink-0 text-sm">
                      2
                    </span>
                    <span>You have {quiz?.duration} minutes to complete the quiz.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-primary-100 text-primary-700 font-bold rounded-full w-6 h-6 flex items-center justify-center mr-3 flex-shrink-0 text-sm">
                      3
                    </span>
                    <span>Each question has 4 options. Select the most appropriate answer.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-primary-100 text-primary-700 font-bold rounded-full w-6 h-6 flex items-center justify-center mr-3 flex-shrink-0 text-sm">
                      4
                    </span>
                    <span>Your answers are automatically saved as you progress.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-primary-100 text-primary-700 font-bold rounded-full w-6 h-6 flex items-center justify-center mr-3 flex-shrink-0 text-sm">
                      5
                    </span>
                    <span>The quiz will auto-submit when the timer reaches zero.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-primary-100 text-primary-700 font-bold rounded-full w-6 h-6 flex items-center justify-center mr-3 flex-shrink-0 text-sm">
                      6
                    </span>
                    <span>You can navigate between questions using Previous and Next buttons.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-primary-100 text-primary-700 font-bold rounded-full w-6 h-6 flex items-center justify-center mr-3 flex-shrink-0 text-sm">
                      7
                    </span>
                    <span>Click "Finish Quiz" when you're done to submit your answers.</span>
                  </li>
                </ul>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-800 font-medium text-sm">
                  ⚠️ Once you start the quiz, the timer cannot be paused. Make sure you have a stable
                  internet connection and sufficient time before starting.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleStart}
                className="flex-1 bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-lg transition-all flex items-center justify-center space-x-2"
              >
                <Play size={20} />
                <span>Start Quiz Now</span>
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="btn-outline px-6"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizInstructions;
