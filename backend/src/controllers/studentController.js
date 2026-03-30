import { body } from 'express-validator';
import Quiz from '../models/Quiz.js';
import QuizQuestion from '../models/QuizQuestion.js';
import Attempt from '../models/Attempt.js';
import Answer from '../models/Answer.js';
import Question from '../models/Question.js';
import mongoose from 'mongoose';
import { successResponse, errorResponse } from '../utils/responseHandler.js';

// @desc    Get available quizzes
// @route   GET /api/student/quizzes
// @access  Private/Student
export const getAvailableQuizzes = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({ isActive: true }).sort({ createdAt: -1 });

    // Check attempt status for each quiz
    const quizzesWithStatus = await Promise.all(
      quizzes.map(async (quiz) => {
        // Get all attempts for this quiz
        const attempts = await Attempt.find({
          userId: req.user._id,
          quizId: quiz._id,
        }).sort({ createdAt: -1 });

        // Prioritize: COMPLETED > IN_PROGRESS > null
        let attempt = null;
        const completedAttempt = attempts.find(a => a.status === 'COMPLETED');
        const inProgressAttempt = attempts.find(a => a.status === 'IN_PROGRESS');
        
        if (completedAttempt) {
          attempt = completedAttempt;
        } else if (inProgressAttempt) {
          attempt = inProgressAttempt;
        }

        const questionCount = await QuizQuestion.countDocuments({
          quizId: quiz._id,
        });

        return {
          ...quiz.toObject(),
          questionCount,
          attemptStatus: attempt ? attempt.status : null,
          attemptId: attempt ? attempt._id : null,
          score: attempt && attempt.status === 'COMPLETED' ? attempt.score : null,
        };
      })
    );

    return successResponse(res, 200, 'Quizzes retrieved successfully', {
      quizzes: quizzesWithStatus,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Start quiz attempt
// @route   POST /api/student/quiz/:id/start
// @access  Private/Student
export const startQuiz = async (req, res, next) => {
  try {
    const quizId = req.params.id;

    // Verify quiz exists and is active
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return errorResponse(res, 404, 'Quiz not found');
    }

    if (!quiz.isActive) {
      return errorResponse(res, 400, 'Quiz is not active');
    }

    // Get all attempts for this user and quiz
    const attempts = await Attempt.find({
      userId: req.user._id,
      quizId,
    }).sort({ createdAt: -1 });

    // Check for completed attempt first
    const completedAttempt = attempts.find(a => a.status === 'COMPLETED');
    if (completedAttempt) {
      return errorResponse(res, 400, 'You have already completed this quiz. View your report instead.');
    }

    // Check for in-progress attempt
    let attempt = attempts.find(a => a.status === 'IN_PROGRESS');

    // If there's an in-progress attempt, resume it
    if (attempt) {
      const answers = await Answer.find({ attemptId: attempt._id });
      const quizQuestions = await QuizQuestion.find({ quizId })
        .populate('questionId')
        .sort({ order: 1 });

      // Calculate remaining time
      const elapsedTime = Math.floor(
        (Date.now() - attempt.startTime.getTime()) / 1000
      );
      const remainingTime = Math.max(0, quiz.duration * 60 - elapsedTime);

      // If time has expired, auto-complete the attempt
      if (remainingTime <= 0) {
        const allAnswers = await Answer.find({ attemptId: attempt._id });
        const totalScore = allAnswers.reduce((sum, ans) => sum + ans.marksAwarded, 0);
        
        attempt.status = 'COMPLETED';
        attempt.score = totalScore;
        attempt.endTime = new Date();
        await attempt.save();
        
        return errorResponse(res, 400, 'Quiz time has expired. Your quiz has been auto-submitted.');
      }

      // Format questions (hide correct answer and solution)
      const questions = quizQuestions.map((qq) => ({
        _id: qq.questionId._id,
        question: qq.questionId.question,
        options: qq.questionId.options,
        order: qq.order,
        marks: qq.marks,
      }));

      // Map saved answers
      const savedAnswers = {};
      answers.forEach((ans) => {
        savedAnswers[ans.questionId.toString()] = ans.selectedOption;
      });

      return successResponse(res, 200, 'Resuming quiz attempt', {
        attempt,
        quiz: {
          _id: quiz._id,
          title: quiz.title,
          duration: quiz.duration,
          totalMarks: quiz.totalMarks,
        },
        questions,
        savedAnswers,
        remainingTime,
      });
    }

    // Create new attempt
    attempt = await Attempt.create({
      userId: req.user._id,
      quizId,
      startTime: new Date(),
    });

    // Get quiz questions
    const quizQuestions = await QuizQuestion.find({ quizId })
      .populate('questionId')
      .sort({ order: 1 });

    // Format questions (hide correct answer and solution)
    const questions = quizQuestions.map((qq) => ({
      _id: qq.questionId._id,
      question: qq.questionId.question,
      options: qq.questionId.options,
      order: qq.order,
      marks: qq.marks,
    }));

    return successResponse(res, 201, 'Quiz attempt started', {
      attempt,
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        duration: quiz.duration,
        totalMarks: quiz.totalMarks,
      },
      questions,
      savedAnswers: {},
      remainingTime: quiz.duration * 60,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Save answer
// @route   POST /api/student/quiz/:id/answer
// @access  Private/Student
export const saveAnswer = async (req, res, next) => {
  try {
    const { questionId, selectedOption } = req.body;
    const quizId = req.params.id;

    // Find active attempt
    const attempt = await Attempt.findOne({
      userId: req.user._id,
      quizId,
      status: 'IN_PROGRESS',
    });

    if (!attempt) {
      return errorResponse(res, 404, 'No active attempt found');
    }

    // Verify question belongs to quiz
    const quizQuestion = await QuizQuestion.findOne({ quizId, questionId });
    if (!quizQuestion) {
      return errorResponse(res, 400, 'Question does not belong to this quiz');
    }

    // Get correct answer
    const question = await Question.findById(questionId);
    const isCorrect = question.correctOption === selectedOption;

    // Upsert answer
    const answer = await Answer.findOneAndUpdate(
      { attemptId: attempt._id, questionId },
      {
        selectedOption,
        isCorrect,
        marksAwarded: isCorrect ? quizQuestion.marks : 0,
        answeredAt: new Date(),
      },
      { upsert: true, new: true }
    );

    return successResponse(res, 200, 'Answer saved successfully', { answer });
  } catch (error) {
    next(error);
  }
};

// @desc    Finish quiz
// @route   POST /api/student/quiz/:id/finish
// @access  Private/Student
export const finishQuiz = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const quizId = req.params.id;

    // Find active attempt
    const attempt = await Attempt.findOne({
      userId: req.user._id,
      quizId,
      status: 'IN_PROGRESS',
    }).session(session);

    if (!attempt) {
      await session.abortTransaction();
      return errorResponse(res, 404, 'No active attempt found');
    }

    // Verify time hasn't exceeded duration
    const quiz = await Quiz.findById(quizId).session(session);
    const elapsedTime = Math.floor(
      (Date.now() - attempt.startTime.getTime()) / 1000
    );

    if (elapsedTime > quiz.duration * 60 + 60) {
      // Allow 60 seconds buffer
      await session.abortTransaction();
      return errorResponse(res, 400, 'Quiz time exceeded');
    }

    // Calculate total score
    const answers = await Answer.find({ attemptId: attempt._id }).session(session);
    const totalScore = answers.reduce((sum, ans) => sum + ans.marksAwarded, 0);

    // Update attempt
    attempt.status = 'COMPLETED';
    attempt.score = totalScore;
    attempt.endTime = new Date();
    await attempt.save({ session });

    await session.commitTransaction();

    return successResponse(res, 200, 'Quiz completed successfully', {
      attempt,
      score: totalScore,
      totalMarks: quiz.totalMarks,
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

// @desc    Get quiz report
// @route   GET /api/student/quiz/:id/report
// @access  Private/Student
export const getQuizReport = async (req, res, next) => {
  try {
    const quizId = req.params.id;

    const attempt = await Attempt.findOne({
      userId: req.user._id,
      quizId,
      status: 'COMPLETED',
    }).populate('quizId');

    if (!attempt) {
      return errorResponse(res, 404, 'No completed attempt found');
    }

    const answers = await Answer.find({ attemptId: attempt._id }).populate(
      'questionId'
    );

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

// @desc    Get all user attempts
// @route   GET /api/student/attempts
// @access  Private/Student
export const getUserAttempts = async (req, res, next) => {
  try {
    const attempts = await Attempt.find({ userId: req.user._id })
      .populate('quizId', 'title totalMarks duration')
      .sort({ createdAt: -1 });

    return successResponse(res, 200, 'Attempts retrieved successfully', {
      attempts,
    });
  } catch (error) {
    next(error);
  }
};

// Validation rules
export const saveAnswerValidation = [
  body('questionId').notEmpty().withMessage('Question ID is required'),
  body('selectedOption')
    .isInt({ min: 0, max: 3 })
    .withMessage('Selected option must be between 0 and 3'),
];
