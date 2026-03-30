import { body } from 'express-validator';
import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';
import QuizQuestion from '../models/QuizQuestion.js';
import Attempt from '../models/Attempt.js';
import Answer from '../models/Answer.js';
import User from '../models/User.js';
import { successResponse, errorResponse } from '../utils/responseHandler.js';

// ==================== QUESTION MANAGEMENT ====================

// @desc    Create new question
// @route   POST /api/admin/questions
// @access  Private/Admin
export const createQuestion = async (req, res, next) => {
  try {
    const { question, options, correctOption, solution } = req.body;

    const newQuestion = await Question.create({
      question,
      options,
      correctOption,
      solution: solution || '',
      createdBy: req.user._id,
    });

    return successResponse(res, 201, 'Question created successfully', {
      question: newQuestion,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all questions with pagination
// @route   GET /api/admin/questions
// @access  Private/Admin
export const getAllQuestions = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const questions = await Question.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'username');

    const total = await Question.countDocuments();

    return successResponse(res, 200, 'Questions retrieved successfully', {
      questions,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalQuestions: total,
        hasMore: skip + questions.length < total,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single question
// @route   GET /api/admin/questions/:id
// @access  Private/Admin
export const getQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return errorResponse(res, 404, 'Question not found');
    }

    return successResponse(res, 200, 'Question retrieved successfully', {
      question,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update question
// @route   PUT /api/admin/questions/:id
// @access  Private/Admin
export const updateQuestion = async (req, res, next) => {
  try {
    const { question, options, correctOption, solution } = req.body;

    const updatedQuestion = await Question.findByIdAndUpdate(
      req.params.id,
      { question, options, correctOption, solution },
      { new: true, runValidators: true }
    );

    if (!updatedQuestion) {
      return errorResponse(res, 404, 'Question not found');
    }

    return successResponse(res, 200, 'Question updated successfully', {
      question: updatedQuestion,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete question
// @route   DELETE /api/admin/questions/:id
// @access  Private/Admin
export const deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);

    if (!question) {
      return errorResponse(res, 404, 'Question not found');
    }

    // Also delete from quiz mappings
    await QuizQuestion.deleteMany({ questionId: req.params.id });

    return successResponse(res, 200, 'Question deleted successfully');
  } catch (error) {
    next(error);
  }
};

// ==================== QUIZ MANAGEMENT ====================

// @desc    Create new quiz (Step 1)
// @route   POST /api/admin/quiz
// @access  Private/Admin
export const createQuiz = async (req, res, next) => {
  try {
    const { title, totalMarks, duration } = req.body;

    const quiz = await Quiz.create({
      title,
      totalMarks,
      duration,
      createdBy: req.user._id,
    });

    return successResponse(res, 201, 'Quiz created successfully', { quiz });
  } catch (error) {
    next(error);
  }
};

// @desc    Add questions to quiz (Step 2)
// @route   POST /api/admin/quiz/:quizId/questions
// @access  Private/Admin
export const addQuestionsToQuiz = async (req, res, next) => {
  try {
    const { quizId } = req.params;
    const { questions } = req.body; // [{ questionId, order, marks }]

    // Verify quiz exists
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return errorResponse(res, 404, 'Quiz not found');
    }

    // Delete existing questions for this quiz
    await QuizQuestion.deleteMany({ quizId });

    // Validate and create quiz questions
    const quizQuestions = [];
    let totalMarks = 0;

    for (const q of questions) {
      const question = await Question.findById(q.questionId);
      if (!question) {
        return errorResponse(res, 404, `Question ${q.questionId} not found`);
      }

      totalMarks += q.marks;

      quizQuestions.push({
        quizId,
        questionId: q.questionId,
        order: q.order,
        marks: q.marks,
      });
    }

    // Update quiz total marks
    quiz.totalMarks = totalMarks;
    await quiz.save();

    // Bulk insert quiz questions
    await QuizQuestion.insertMany(quizQuestions);

    return successResponse(res, 201, 'Questions added to quiz successfully', {
      quiz,
      questionsAdded: quizQuestions.length,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all quizzes
// @route   GET /api/admin/quizzes
// @access  Private/Admin
export const getAllQuizzes = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find()
      .sort({ createdAt: -1 })
      .populate('createdBy', 'username');

    // Get question count and unique participant count for each quiz
    const quizzesWithDetails = await Promise.all(
      quizzes.map(async (quiz) => {
        const questionCount = await QuizQuestion.countDocuments({
          quizId: quiz._id,
        });
        
        // Count unique users who attempted (not total attempts)
        const uniqueParticipants = await Attempt.distinct('userId', { quizId: quiz._id });
        const attemptCount = uniqueParticipants.length;

        return {
          ...quiz.toObject(),
          questionCount,
          attemptCount,
        };
      })
    );

    return successResponse(res, 200, 'Quizzes retrieved successfully', {
      quizzes: quizzesWithDetails,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single quiz with questions
// @route   GET /api/admin/quiz/:id
// @access  Private/Admin
export const getQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return errorResponse(res, 404, 'Quiz not found');
    }

    const quizQuestions = await QuizQuestion.find({ quizId: req.params.id })
      .populate('questionId')
      .sort({ order: 1 });

    return successResponse(res, 200, 'Quiz retrieved successfully', {
      quiz,
      questions: quizQuestions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update quiz
// @route   PUT /api/admin/quiz/:id
// @access  Private/Admin
export const updateQuiz = async (req, res, next) => {
  try {
    const { title, duration, isActive } = req.body;

    const quiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      { title, duration, isActive },
      { new: true, runValidators: true }
    );

    if (!quiz) {
      return errorResponse(res, 404, 'Quiz not found');
    }

    return successResponse(res, 200, 'Quiz updated successfully', { quiz });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete quiz
// @route   DELETE /api/admin/quiz/:id
// @access  Private/Admin
export const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.id);

    if (!quiz) {
      return errorResponse(res, 404, 'Quiz not found');
    }

    // Delete related data
    await QuizQuestion.deleteMany({ quizId: req.params.id });
    await Attempt.deleteMany({ quizId: req.params.id });

    return successResponse(res, 200, 'Quiz deleted successfully');
  } catch (error) {
    next(error);
  }
};

// ==================== REPORTS ====================

// @desc    Get quiz participants
// @route   GET /api/admin/quiz/:id/participants
// @access  Private/Admin
export const getQuizParticipants = async (req, res, next) => {
  try {
    const attempts = await Attempt.find({ quizId: req.params.id })
      .populate('userId', 'username')
      .sort({ createdAt: -1 });

    // Group by user and prioritize COMPLETED over IN_PROGRESS
    const userAttemptsMap = new Map();
    
    for (const attempt of attempts) {
      const odohUserId = attempt.userId._id.toString();
      const existing = userAttemptsMap.get(odohUserId);
      
      if (!existing) {
        userAttemptsMap.set(odohUserId, attempt);
      } else if (attempt.status === 'COMPLETED' && existing.status !== 'COMPLETED') {
        // Replace IN_PROGRESS with COMPLETED
        userAttemptsMap.set(odohUserId, attempt);
      }
    }

    const uniqueParticipants = Array.from(userAttemptsMap.values());

    return successResponse(res, 200, 'Participants retrieved successfully', {
      participants: uniqueParticipants,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed report for specific user
// @route   GET /api/admin/quiz/:id/report/:userId
// @access  Private/Admin
export const getUserQuizReport = async (req, res, next) => {
  try {
    const { id: quizId, userId } = req.params;

    const attempt = await Attempt.findOne({
      quizId,
      userId,
      status: 'COMPLETED',
    }).populate('quizId');

    if (!attempt) {
      return errorResponse(res, 404, 'No completed attempt found');
    }

    const answers = await Answer.find({ attemptId: attempt._id })
      .populate('questionId');

    const quizQuestions = await QuizQuestion.find({ quizId })
      .populate('questionId')
      .sort({ order: 1 });

    // Map answers to questions
    const detailedReport = quizQuestions.map((qq) => {
      const answer = answers.find(
        (a) => a.questionId._id.toString() === qq.questionId._id.toString()
      );

      return {
        order: qq.order,
        question: qq.questionId.question,
        options: qq.questionId.options,
        correctOption: qq.questionId.correctOption,
        solution: qq.questionId.solution,
        selectedOption: answer?.selectedOption ?? null,
        isCorrect: answer?.isCorrect || false,
        marks: qq.marks,
        marksAwarded: answer?.marksAwarded || 0,
      };
    });

    return successResponse(res, 200, 'Report retrieved successfully', {
      attempt,
      report: detailedReport,
    });
  } catch (error) {
    next(error);
  }
};

// Validation rules
export const questionValidation = [
  body('question').trim().notEmpty().withMessage('Question is required'),
  body('options')
    .isArray({ min: 4, max: 4 })
    .withMessage('Must provide exactly 4 options'),
  body('correctOption')
    .isInt({ min: 0, max: 3 })
    .withMessage('Correct option must be between 0 and 3'),
];

export const quizValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('totalMarks')
    .isInt({ min: 1 })
    .withMessage('Total marks must be at least 1'),
  body('duration')
    .isInt({ min: 1 })
    .withMessage('Duration must be at least 1 minute'),
];

export const addQuestionsValidation = [
  body('questions').isArray({ min: 1 }).withMessage('At least one question is required'),
  body('questions.*.questionId').notEmpty().withMessage('Question ID is required'),
  body('questions.*.order').isInt({ min: 1 }).withMessage('Order must be a positive integer'),
  body('questions.*.marks').isInt({ min: 1 }).withMessage('Marks must be at least 1'),
];
