import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },
    options: {
      type: [String],
      required: [true, 'Options are required'],
      validate: {
        validator: function (v) {
          return v.length === 4;
        },
        message: 'Question must have exactly 4 options',
      },
    },
    correctOption: {
      type: Number,
      required: [true, 'Correct option is required'],
      min: 0,
      max: 3,
    },
    solution: {
      type: String,
      trim: true,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
questionSchema.index({ createdBy: 1, createdAt: -1 });

const Question = mongoose.model('Question', questionSchema);

export default Question;
