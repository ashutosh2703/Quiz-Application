import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import QuestionBank from './pages/QuestionBank';
import CreateQuiz from './pages/CreateQuiz';
import AddQuestions from './pages/AddQuestions';
import Participants from './pages/Participants';
import Report from './pages/Report';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="questions" element={<QuestionBank />} />
            <Route path="quiz/create" element={<CreateQuiz />} />
            <Route path="quiz/:id/add-questions" element={<AddQuestions />} />
            <Route path="quiz/:id/participants" element={<Participants />} />
            <Route path="quiz/:id/report/:userId" element={<Report />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
