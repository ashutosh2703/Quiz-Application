import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizService } from '../services/adminService';
import { Eye, Clock, Award } from 'lucide-react';

const Participants = () => {
  const { id: quizId } = useParams();
  const navigate = useNavigate();
  const [participants, setParticipants] = useState([]);
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [quizId]);

  const fetchData = async () => {
    try {
      const [participantsRes, quizRes] = await Promise.all([
        quizService.getParticipants(quizId),
        quizService.getById(quizId),
      ]);
      setParticipants(participantsRes.data.participants);
      setQuiz(quizRes.data.quiz);
    } catch (err) {
      alert('Failed to load participants');
    } finally {
      setLoading(false);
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
      <div className="mb-8">
        <button
          onClick={() => navigate('/dashboard')}
          className="text-primary-600 hover:text-primary-700 mb-4"
        >
          ← Back to Dashboard
        </button>
        <h1 className="text-3xl font-bold text-gray-900">{quiz?.title}</h1>
        <p className="text-gray-600 mt-1">Quiz Participants & Results</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Attempts</p>
              <p className="text-2xl font-bold text-gray-900">{participants.length}</p>
            </div>
            <Eye className="text-primary-600" size={32} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Duration</p>
              <p className="text-2xl font-bold text-gray-900">{quiz?.duration} min</p>
            </div>
            <Clock className="text-primary-600" size={32} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Marks</p>
              <p className="text-2xl font-bold text-gray-900">{quiz?.totalMarks}</p>
            </div>
            <Award className="text-primary-600" size={32} />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Participants</h2>
        
        {participants.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No attempts yet
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Student</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Score</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Started At</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((participant) => (
                  <tr key={participant._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <span className="font-medium text-gray-900">
                        {participant.userId?.username || 'Unknown'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`badge ${
                          participant.status === 'COMPLETED'
                            ? 'badge-success'
                            : 'badge-warning'
                        }`}
                      >
                        {participant.status === 'COMPLETED' ? 'Completed' : 'In Progress'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {participant.status === 'COMPLETED' ? (
                        <span className="font-semibold text-gray-900">
                          {participant.score}/{quiz?.totalMarks}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-gray-600 text-sm">
                      {new Date(participant.startTime).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {participant.status === 'COMPLETED' && (
                        <button
                          onClick={() =>
                            navigate(`/quiz/${quizId}/report/${participant.userId._id}`)
                          }
                          className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                        >
                          View Report
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Participants;
