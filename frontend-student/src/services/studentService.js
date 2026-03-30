import api from './api';

export const studentService = {
  async getQuizzes() {
    const response = await api.get('/student/quizzes');
    return response.data;
  },

  async startQuiz(quizId) {
    const response = await api.post(`/student/quiz/${quizId}/start`);
    return response.data;
  },

  async saveAnswer(quizId, questionId, selectedOption) {
    const response = await api.post(`/student/quiz/${quizId}/answer`, {
      questionId,
      selectedOption,
    });
    return response.data;
  },

  async finishQuiz(quizId) {
    const response = await api.post(`/student/quiz/${quizId}/finish`);
    return response.data;
  },

  async getReport(quizId) {
    const response = await api.get(`/student/quiz/${quizId}/report`);
    return response.data;
  },

  async getAttempts() {
    const response = await api.get('/student/attempts');
    return response.data;
  },
};
