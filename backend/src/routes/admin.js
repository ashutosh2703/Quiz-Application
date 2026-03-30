import express from 'express';
import {
  createQuestion,
  getAllQuestions,
  getQuestion,
  updateQuestion,
  deleteQuestion,
  createQuiz,
  addQuestionsToQuiz,
  getAllQuizzes,
  getQuiz,
  updateQuiz,
  deleteQuiz,
  getQuizParticipants,
  getUserQuizReport,
  questionValidation,
  quizValidation,
  addQuestionsValidation,
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validator.js';

const router = express.Router();

// All admin routes require authentication and ADMIN role
router.use(authenticate, authorize('ADMIN'));

// Question routes
router.post('/questions', questionValidation, validate, createQuestion);
router.get('/questions', getAllQuestions);
router.get('/questions/:id', getQuestion);
router.put('/questions/:id', questionValidation, validate, updateQuestion);
router.delete('/questions/:id', deleteQuestion);

// Quiz routes
router.post('/quiz', quizValidation, validate, createQuiz);
router.post('/quiz/:quizId/questions', addQuestionsValidation, validate, addQuestionsToQuiz);
router.get('/quizzes', getAllQuizzes);
router.get('/quiz/:id', getQuiz);
router.put('/quiz/:id', updateQuiz);
router.delete('/quiz/:id', deleteQuiz);

// Report routes
router.get('/quiz/:id/participants', getQuizParticipants);
router.get('/quiz/:id/report/:userId', getUserQuizReport);

export default router;
