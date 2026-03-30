import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';
import QuizQuestion from '../models/QuizQuestion.js';

dotenv.config();

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Question.deleteMany({});
    await Quiz.deleteMany({});
    await QuizQuestion.deleteMany({});
    console.log('🧹 Cleared existing data');

    // Create users
    const admin = await User.create({
      username: 'admin',
      password: 'admin123',
      role: 'ADMIN',
    });

    const student1 = await User.create({
      username: 'student1',
      password: 'student123',
      role: 'STUDENT',
    });

    const student2 = await User.create({
      username: 'student2',
      password: 'student123',
      role: 'STUDENT',
    });

    console.log('✅ Created users');
    console.log('   Admin: username=admin, password=admin123');
    console.log('   Student1: username=student1, password=student123');
    console.log('   Student2: username=student2, password=student123');

    // Create JavaScript questions
    const questions = await Question.create([
      {
        question: 'What is the output of typeof null in JavaScript?',
        options: ['null', 'undefined', 'object', 'number'],
        correctOption: 2,
        solution: 'typeof null returns "object" due to a legacy bug in JavaScript that has been kept for compatibility reasons.',
        createdBy: admin._id,
      },
      {
        question: 'Which method is used to add elements to the end of an array?',
        options: ['push()', 'pop()', 'shift()', 'unshift()'],
        correctOption: 0,
        solution: 'The push() method adds one or more elements to the end of an array and returns the new length of the array.',
        createdBy: admin._id,
      },
      {
        question: 'What does "=== " operator do in JavaScript?',
        options: [
          'Compares values only',
          'Compares types only',
          'Compares both value and type',
          'Assigns value',
        ],
        correctOption: 2,
        solution: 'The === operator performs strict equality comparison, checking both value and type without type coercion.',
        createdBy: admin._id,
      },
      {
        question: 'Which of the following is not a JavaScript data type?',
        options: ['String', 'Boolean', 'Float', 'Number'],
        correctOption: 2,
        solution: 'JavaScript has a single Number type for all numeric values. There is no separate Float type.',
        createdBy: admin._id,
      },
      {
        question: 'What is a closure in JavaScript?',
        options: [
          'A function with no return value',
          'A function that has access to its outer scope',
          'A function that returns another function',
          'A self-executing function',
        ],
        correctOption: 1,
        solution: 'A closure is a function that has access to variables in its outer (enclosing) lexical scope, even after the outer function has returned.',
        createdBy: admin._id,
      },
      {
        question: 'What does the "let" keyword do in JavaScript?',
        options: [
          'Declares a constant variable',
          'Declares a block-scoped variable',
          'Declares a global variable',
          'Declares a function-scoped variable',
        ],
        correctOption: 1,
        solution: 'The let keyword declares a block-scoped local variable, optionally initializing it to a value.',
        createdBy: admin._id,
      },
      {
        question: 'What is the purpose of the "this" keyword?',
        options: [
          'References the current object',
          'Creates a new object',
          'Refers to the parent object',
          'Refers to the window object',
        ],
        correctOption: 0,
        solution: 'The "this" keyword refers to the object that is executing the current function.',
        createdBy: admin._id,
      },
      {
        question: 'Which method is used to remove the last element from an array?',
        options: ['pop()', 'push()', 'shift()', 'splice()'],
        correctOption: 0,
        solution: 'The pop() method removes the last element from an array and returns that element.',
        createdBy: admin._id,
      },
      {
        question: 'What is the result of "2" + 2 in JavaScript?',
        options: ['4', '"4"', '"22"', 'NaN'],
        correctOption: 2,
        solution: 'JavaScript coerces the number 2 to a string and concatenates, resulting in "22".',
        createdBy: admin._id,
      },
      {
        question: 'What does JSON.parse() do?',
        options: [
          'Converts JavaScript object to JSON string',
          'Converts JSON string to JavaScript object',
          'Validates JSON syntax',
          'Creates a new JSON object',
        ],
        correctOption: 1,
        solution: 'JSON.parse() parses a JSON string and constructs the JavaScript value or object described by the string.',
        createdBy: admin._id,
      },
    ]);

    console.log(`✅ Created ${questions.length} questions`);

    // Create quizzes
    const quiz1 = await Quiz.create({
      title: 'JavaScript Basics Quiz',
      totalMarks: 50,
      duration: 30,
      createdBy: admin._id,
      isActive: true,
    });

    const quiz2 = await Quiz.create({
      title: 'Advanced JavaScript Concepts',
      totalMarks: 40,
      duration: 25,
      createdBy: admin._id,
      isActive: true,
    });

    console.log('✅ Created quizzes');

    // Add questions to Quiz 1 (first 5 questions)
    const quiz1Questions = questions.slice(0, 5).map((q, index) => ({
      quizId: quiz1._id,
      questionId: q._id,
      order: index + 1,
      marks: 10,
    }));

    await QuizQuestion.insertMany(quiz1Questions);
    console.log(`✅ Added ${quiz1Questions.length} questions to Quiz 1`);

    // Add questions to Quiz 2 (last 4 questions)
    const quiz2Questions = questions.slice(5, 9).map((q, index) => ({
      quizId: quiz2._id,
      questionId: q._id,
      order: index + 1,
      marks: 10,
    }));

    await QuizQuestion.insertMany(quiz2Questions);
    console.log(`✅ Added ${quiz2Questions.length} questions to Quiz 2`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📝 Summary:');
    console.log(`   Users: ${await User.countDocuments()}`);
    console.log(`   Questions: ${await Question.countDocuments()}`);
    console.log(`   Quizzes: ${await Quiz.countDocuments()}`);
    console.log(`   Quiz Questions: ${await QuizQuestion.countDocuments()}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
