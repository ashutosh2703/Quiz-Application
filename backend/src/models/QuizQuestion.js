import mongoose from 'mongoose';

const quizQuestionSchema = new mongoose.Schema(
  {
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    order: {
      type: Number,
      required: true,
      min: 1,
    },
    marks: {
      type: Number,
      required: true,
      min: [1, 'Marks must be at least 1'],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure unique question per quiz and order
quizQuestionSchema.index({ quizId: 1, questionId: 1 }, { unique: true });
quizQuestionSchema.index({ quizId: 1, order: 1 }, { unique: true });

// Index for faster queries
quizQuestionSchema.index({ quizId: 1 });

const QuizQuestion = mongoose.model('QuizQuestion', quizQuestionSchema);

export default QuizQuestion;
