# Quiz Application Backend

Production-ready RESTful API for quiz management system built with Node.js, Express, and MongoDB.

## Features

- 🔐 JWT Authentication with httpOnly cookies
- 👥 Role-based access control (Admin/Student)
- 📝 Complete quiz management system
- ⏱️ Quiz timer with auto-submit
- 📊 Detailed reports and analytics
- ✅ Input validation and error handling
- 🔒 Security best practices (Helmet, CORS, Rate limiting)
- 🎯 Resume quiz functionality

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken) + bcryptjs
- **Validation**: express-validator
- **Security**: helmet, cors, express-rate-limit, cookie-parser

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   - `MONGODB_URI`: Your MongoDB connection string
   - `JWT_SECRET`: Strong secret key for JWT
   - `PORT`: Server port (default: 5000)

3. Start MongoDB (if running locally):
   ```bash
   mongod
   ```

4. Seed the database with sample data:
   ```bash
   npm run seed
   ```
   
   This creates:
   - Admin user: `username=admin, password=admin123`
   - Student users: `username=student1/student2, password=student123`
   - 10 JavaScript questions
   - 2 sample quizzes

5. Start the server:
   ```bash
   # Development mode with auto-restart
   npm run dev
   
   # Production mode
   npm start
   ```

6. Server will be running at `http://localhost:5000`

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register
```http
POST /auth/register
Content-Type: application/json

{
  "username": "string",
  "password": "string",
  "role": "ADMIN" | "STUDENT"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "username": "string",
  "password": "string"
}
```

#### Get Current User
```http
GET /auth/me
Cookie: token=<jwt-token>
```

#### Logout
```http
POST /auth/logout
Cookie: token=<jwt-token>
```

### Admin Endpoints

All admin endpoints require authentication and ADMIN role.

#### Questions

```http
# Create question
POST /admin/questions

# Get all questions (paginated)
GET /admin/questions?page=1&limit=20

# Get single question
GET /admin/questions/:id

# Update question
PUT /admin/questions/:id

# Delete question
DELETE /admin/questions/:id
```

#### Quizzes

```http
# Create quiz (Step 1)
POST /admin/quiz

# Add questions to quiz (Step 2)
POST /admin/quiz/:quizId/questions

# Get all quizzes
GET /admin/quizzes

# Get single quiz
GET /admin/quiz/:id

# Update quiz
PUT /admin/quiz/:id

# Delete quiz
DELETE /admin/quiz/:id

# Get quiz participants
GET /admin/quiz/:id/participants

# Get user's quiz report
GET /admin/quiz/:id/report/:userId
```

### Student Endpoints

All student endpoints require authentication and STUDENT role.

```http
# Get available quizzes
GET /student/quizzes

# Start quiz attempt
POST /student/quiz/:id/start

# Save answer
POST /student/quiz/:id/answer

# Finish quiz
POST /student/quiz/:id/finish

# Get quiz report
GET /student/quiz/:id/report

# Get all attempts
GET /student/attempts
```

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js         # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js   # Auth logic
│   │   ├── adminController.js  # Admin operations
│   │   └── studentController.js # Student operations
│   ├── middleware/
│   │   ├── auth.js             # Authentication & authorization
│   │   ├── errorHandler.js     # Global error handler
│   │   └── validator.js        # Validation middleware
│   ├── models/
│   │   ├── User.js             # User schema
│   │   ├── Question.js         # Question schema
│   │   ├── Quiz.js             # Quiz schema
│   │   ├── QuizQuestion.js     # Quiz-Question mapping
│   │   ├── Attempt.js          # Quiz attempt schema
│   │   └── Answer.js           # Answer schema
│   ├── routes/
│   │   ├── auth.js             # Auth routes
│   │   ├── admin.js            # Admin routes
│   │   └── student.js          # Student routes
│   ├── utils/
│   │   ├── jwt.js              # JWT helpers
│   │   ├── responseHandler.js  # Response formatting
│   │   └── seed.js             # Database seeding
│   └── server.js               # Entry point
├── .env                        # Environment variables
├── .gitignore
└── package.json
```

## API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": [ ... ]
}
```

## Security Features

- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ JWT tokens stored in httpOnly cookies
- ✅ Rate limiting on auth endpoints (100 requests per 15 minutes)
- ✅ Helmet for security headers
- ✅ CORS with whitelisted origins
- ✅ Input validation and sanitization
- ✅ MongoDB injection prevention
- ✅ Role-based access control

## Error Handling

The API handles various error types:
- Validation errors
- Authentication errors
- Authorization errors
- Database errors
- Not found errors
- Server errors

All errors return appropriate HTTP status codes and descriptive messages.

## Testing

Use tools like:
- Postman
- Thunder Client (VS Code extension)
- cURL

Import the API collection or test endpoints manually.

## License

MIT
