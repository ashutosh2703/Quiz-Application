import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { questionService, quizService } from '../services/adminService';
import { Plus, Trash2, GripVertical, Search } from 'lucide-react';

const AddQuestions = () => {
  const { id: quizId } = useParams();
  const navigate = useNavigate();
  const [availableQuestions, setAvailableQuestions] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerms, setSearchTerms] = useState({});

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const response = await questionService.getAll(1, 500);
      setAvailableQuestions(response.data.questions);
    } catch (err) {
      alert('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const addQuestion = () => {
    setSelectedQuestions([
      ...selectedQuestions,
      { questionId: '', marks: 10, order: selectedQuestions.length + 1 },
    ]);
  };

  const removeQuestion = (index) => {
    const updated = selectedQuestions.filter((_, i) => i !== index);
    updated.forEach((q, i) => (q.order = i + 1));
    setSelectedQuestions(updated);
    // Clean up search term for removed question
    const newSearchTerms = { ...searchTerms };
    delete newSearchTerms[index];
    setSearchTerms(newSearchTerms);
  };

  const updateQuestion = (index, field, value) => {
    const updated = [...selectedQuestions];
    updated[index][field] = value;
    setSelectedQuestions(updated);
  };

  const updateSearchTerm = (index, value) => {
    setSearchTerms({ ...searchTerms, [index]: value });
  };

  const getFilteredQuestions = (index) => {
    const searchTerm = searchTerms[index] || '';
    const selectedIds = selectedQuestions.map(q => q.questionId).filter(Boolean);
    
    return availableQuestions.filter(q => {
      // Don't show already selected questions (except the current one)
      if (selectedIds.includes(q._id) && selectedQuestions[index]?.questionId !== q._id) {
        return false;
      }
      // Filter by search term
      if (searchTerm) {
        return q.question.toLowerCase().includes(searchTerm.toLowerCase());
      }
      return true;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (selectedQuestions.length === 0) {
      alert('Please add at least one question');
      return;
    }

    const invalid = selectedQuestions.some((q) => !q.questionId || !q.marks);
    if (invalid) {
      alert('Please fill all fields');
      return;
    }

    setSaving(true);
    try {
      await quizService.addQuestions(quizId, selectedQuestions);
      alert('Quiz created successfully!');
      navigate('/dashboard');
    } catch (err) {
      alert('Failed to add questions');
    } finally {
      setSaving(false);
    }
  };

  const getTotalMarks = () => {
    return selectedQuestions.reduce((sum, q) => sum + (parseInt(q.marks) || 0), 0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Add Questions to Quiz</h1>
        <p className="text-gray-600 mt-1">Step 2: Select and configure questions</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total Questions</p>
            <p className="text-2xl font-bold text-gray-900">{selectedQuestions.length}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Total Marks</p>
            <p className="text-2xl font-bold text-blue-600">{getTotalMarks()}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Available Questions</p>
            <p className="text-2xl font-bold text-green-600">{availableQuestions.length}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {selectedQuestions.map((sq, index) => {
              const filteredQuestions = getFilteredQuestions(index);
              const selectedQuestion = availableQuestions.find(q => q._id === sq.questionId);
              
              return (
                <div key={index} className="flex gap-3 p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <div className="flex items-center text-gray-400">
                    <GripVertical size={20} />
                  </div>
                  
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-8">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Question {index + 1}
                      </label>
                      
                      {/* Search input */}
                      <div className="relative mb-2">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search questions..."
                          value={searchTerms[index] || ''}
                          onChange={(e) => updateSearchTerm(index, e.target.value)}
                          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      
                      {/* Question dropdown */}
                      <select
                        value={sq.questionId}
                        onChange={(e) => updateQuestion(index, 'questionId', e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      >
                        <option value="">Select a question ({filteredQuestions.length} available)</option>
                        {filteredQuestions.map((q) => (
                          <option key={q._id} value={q._id}>
                            {q.question.length > 80 ? q.question.substring(0, 80) + '...' : q.question}
                          </option>
                        ))}
                      </select>
                      
                      {/* Show selected question preview */}
                      {selectedQuestion && (
                        <p className="mt-2 text-xs text-gray-500 bg-white p-2 rounded border">
                          <strong>Selected:</strong> {selectedQuestion.question}
                        </p>
                      )}
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Marks
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={sq.marks}
                        onChange={(e) => updateQuestion(index, 'marks', parseInt(e.target.value))}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mt-8"
                        required
                      />
                    </div>

                    <div className="md:col-span-1 flex items-end">
                      <button
                        type="button"
                        onClick={() => removeQuestion(index)}
                        className="w-full p-2 text-red-600 hover:bg-red-50 rounded mt-8"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={addQuestion}
            className="w-full py-3 px-4 border-2 border-dashed border-gray-300 text-gray-600 rounded-lg hover:border-blue-500 hover:text-blue-600 transition-colors flex items-center justify-center space-x-2"
          >
            <Plus size={20} />
            <span>Add Question</span>
          </button>

          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button 
              type="submit" 
              disabled={saving} 
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
            >
              {saving ? 'Creating Quiz...' : 'Create Quiz'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddQuestions;
