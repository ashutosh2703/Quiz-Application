import express from 'express';
import {
  getAvailableQuizzes,
  startQuiz,
  saveAnswer,
  finishQuiz,
  getQuizReport,
  getUserAttempts,
  saveAnswerValidation,
} from '../controllers/studentController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validator.js';

const router = express.Router();

// All student routes require authentication and STUDENT role
router.use(authenticate, authorize('STUDENT'));

router.get('/quizzes', getAvailableQuizzes);
router.post('/quiz/:id/start', startQuiz);
router.post('/quiz/:id/answer', saveAnswerValidation, validate, saveAnswer);
router.post('/quiz/:id/finish', finishQuiz);
router.get('/quiz/:id/report', getQuizReport);
router.get('/attempts', getUserAttempts);

export default router;
