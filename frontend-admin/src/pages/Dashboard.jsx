import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizService } from '../services/adminService';
import { Plus, Users, Trash2, Clock, Award, FileText } from 'lucide-react';

const Dashboard = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const response = await quizService.getAll();
      setQuizzes(response.data.quizzes);
    } catch (err) {
      setError('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this quiz?')) return;

    try {
      await quizService.delete(id);
      setQuizzes(quizzes.filter((q) => q._id !== id));
    } catch (err) {
      alert('Failed to delete quiz');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quiz Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage and monitor your quizzes</p>
        </div>
        <button
          onClick={() => navigate('/quiz/create')}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Create New Quiz</span>
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {quizzes.length === 0 ? (
        <div className="card text-center py-12">
          <FileText size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No quizzes yet</h3>
          <p className="text-gray-600 mb-4">Get started by creating your first quiz</p>
          <button onClick={() => navigate('/quiz/create')} className="btn-primary">
            Create Quiz
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <div key={quiz._id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900 flex-1">{quiz.title}</h3>
                <span
                  className={`badge ${
                    quiz.isActive ? 'badge-success' : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {quiz.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center text-sm text-gray-600">
                  <FileText size={16} className="mr-2" />
                  <span>{quiz.questionCount || 0} Questions</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock size={16} className="mr-2" />
                  <span>{quiz.duration} minutes</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Award size={16} className="mr-2" />
                  <span>{quiz.totalMarks} marks</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Users size={16} className="mr-2" />
                  <span>{quiz.attemptCount || 0} attempts</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/quiz/${quiz._id}/participants`)}
                  className="flex-1 btn-outline text-sm py-2"
                >
                  <Users size={16} className="inline mr-1" />
                  Participants
                </button>
                <button
                  onClick={() => handleDelete(quiz._id)}
                  className="btn-outline text-red-600 hover:bg-red-50 border-red-300 text-sm py-2 px-3"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
