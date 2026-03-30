import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizService } from '../services/adminService';
import { CheckCircle2, XCircle, Award } from 'lucide-react';

const Report = () => {
  const { id: quizId, userId } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [quizId, userId]);

  const fetchReport = async () => {
    try {
      const response = await quizService.getUserReport(quizId, userId);
      setReport(response.data);
    } catch (err) {
      alert('Failed to load report');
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

  if (!report) {
    return <div>Report not found</div>;
  }

  const correctAnswers = report.report.filter((r) => r.isCorrect).length;
  const totalQuestions = report.report.length;
  const percentage = ((report.attempt.score / report.attempt.quizId.totalMarks) * 100).toFixed(1);

  return (
    <div>
      <div className="mb-8">
        <button
          onClick={() => navigate(`/quiz/${quizId}/participants`)}
          className="text-primary-600 hover:text-primary-700 mb-4"
        >
          ← Back to Participants
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Quiz Report</h1>
        <p className="text-gray-600 mt-1">{report.attempt.quizId.title}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-primary-50 to-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-primary-700">Score</p>
              <p className="text-3xl font-bold text-primary-900">
                {report.attempt.score}/{report.attempt.quizId.totalMarks}
              </p>
            </div>
            <Award className="text-primary-600" size={36} />
          </div>
        </div>

        <div className="card">
          <p className="text-sm text-gray-600">Percentage</p>
          <p className="text-3xl font-bold text-gray-900">{percentage}%</p>
        </div>

        <div className="card bg-green-50">
          <p className="text-sm text-green-700">Correct</p>
          <p className="text-3xl font-bold text-green-900">{correctAnswers}</p>
        </div>

        <div className="card bg-red-50">
          <p className="text-sm text-red-700">Incorrect</p>
          <p className="text-3xl font-bold text-red-900">{totalQuestions - correctAnswers}</p>
        </div>
      </div>

      <div className="space-y-6">
        {report.report.map((item, index) => (
          <div key={index} className="card">
            <div className="flex items-start gap-4">
              <div
                className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                  item.isCorrect ? 'bg-green-100' : 'bg-red-100'
                }`}
              >
                {item.isCorrect ? (
                  <CheckCircle2 className="text-green-600" size={24} />
                ) : (
                  <XCircle className="text-red-600" size={24} />
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Question {item.order}
                  </h3>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Marks</p>
                    <p
                      className={`text-lg font-bold ${
                        item.isCorrect ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {item.marksAwarded}/{item.marks}
                    </p>
                  </div>
                </div>

                <p className="text-gray-900 mb-4 font-medium">{item.question}</p>

                <div className="space-y-2 mb-4">
                  {item.options.map((option, idx) => {
                    const isCorrect = idx === item.correctOption;
                    const isSelected = idx === item.selectedOption;

                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-lg border-2 ${
                          isCorrect
                            ? 'border-green-500 bg-green-50'
                            : isSelected
                            ? 'border-red-500 bg-red-50'
                            : 'border-gray-200 bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>
                            <span className="font-medium mr-2">
                              {String.fromCharCode(65 + idx)}.
                            </span>
                            {option}
                          </span>
                          {isCorrect && (
                            <span className="text-green-600 font-medium text-sm">
                              ✓ Correct Answer
                            </span>
                          )}
                          {isSelected && !isCorrect && (
                            <span className="text-red-600 font-medium text-sm">
                              ✗ Your Answer
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {item.solution && (
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm font-semibold text-blue-900 mb-1">Explanation:</p>
                    <p className="text-sm text-blue-800">{item.solution}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Report;
