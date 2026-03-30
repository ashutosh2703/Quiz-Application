import api from './api';

export const questionService = {
  async getAll(page = 1, limit = 20) {
    const response = await api.get(`/admin/questions?page=${page}&limit=${limit}`);
    return response.data;
  },

  async getById(id) {
    const response = await api.get(`/admin/questions/${id}`);
    return response.data;
  },

  async create(questionData) {
    const response = await api.post('/admin/questions', questionData);
    return response.data;
  },

  async update(id, questionData) {
    const response = await api.put(`/admin/questions/${id}`, questionData);
    return response.data;
  },

  async delete(id) {
    const response = await api.delete(`/admin/questions/${id}`);
    return response.data;
  },
};

export const quizService = {
  async getAll() {
    const response = await api.get('/admin/quizzes');
    return response.data;
  },

  async getById(id) {
    const response = await api.get(`/admin/quiz/${id}`);
    return response.data;
  },

  async create(quizData) {
    const response = await api.post('/admin/quiz', quizData);
    return response.data;
  },

  async addQuestions(quizId, questions) {
    const response = await api.post(`/admin/quiz/${quizId}/questions`, { questions });
    return response.data;
  },

  async update(id, quizData) {
    const response = await api.put(`/admin/quiz/${id}`, quizData);
    return response.data;
  },

  async delete(id) {
    const response = await api.delete(`/admin/quiz/${id}`);
    return response.data;
  },

  async getParticipants(quizId) {
    const response = await api.get(`/admin/quiz/${quizId}/participants`);
    return response.data;
  },

  async getUserReport(quizId, userId) {
    const response = await api.get(`/admin/quiz/${quizId}/report/${userId}`);
    return response.data;
  },
};
