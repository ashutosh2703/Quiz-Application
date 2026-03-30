# Quiz Application

Full-stack quiz management system with separate admin and student portals.

## Tech Stack
- **Backend**: Node.js, Express, MongoDB, JWT
- **Frontend**: React, Vite, Tailwind CSS
- **Auth**: JWT with Bearer token headers

## Quick Start

### 1. Backend
```bash
cd backend
npm install
npm run seed   # Create sample data
npm run dev    # http://localhost:5000
```

### 2. Admin Frontend
```bash
cd frontend-admin
npm install
npm run dev    # http://localhost:5174
```

### 3. Student Frontend
```bash
cd frontend-student
npm install
npm run dev    # http://localhost:5173
```

## Demo Credentials
| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Student | student1 | student123 |
| Student | student2 | student123 |

## Features

### Admin Portal
- Question bank management (CRUD)
- Quiz creation with question selection & search
- View participants and detailed reports

### Student Portal
- Browse available quizzes
- Take quiz with live countdown timer
- Auto-save answers, resume interrupted quizzes
- Auto-submit on timeout
- View score and solutions

## Project Structure
```
quiz-app/
├── backend/           # Express API server
├── frontend-admin/    # Admin React app
└── frontend-student/  # Student React app
```

## API Endpoints

### Auth
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register
- `GET /api/auth/me` - Current user

### Admin
- `GET/POST /api/admin/questions` - Question CRUD
- `POST /api/admin/quiz` - Create quiz
- `GET /api/admin/quiz/:id/participants` - View attempts

### Student
- `GET /api/student/quizzes` - Available quizzes
- `POST /api/student/quiz/:id/start` - Start/resume quiz
- `POST /api/student/quiz/:id/answer` - Save answer
- `POST /api/student/quiz/:id/finish` - Submit quiz

## Environment Variables

Create `backend/.env`:
```
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_secret_key
NODE_ENV=development
CLIENT_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174
```

## License
MIT
