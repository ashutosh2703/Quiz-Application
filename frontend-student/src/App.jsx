import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import QuizInstructions from './pages/QuizInstructions';
import QuizTest from './pages/QuizTest';
import QuizReport from './pages/QuizReport';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Navigate to="/dashboard" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quiz/:id/instructions"
            element={
              <ProtectedRoute>
                <QuizInstructions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quiz/:id/test"
            element={
              <ProtectedRoute>
                <QuizTest />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quiz/:id/report"
            element={
              <ProtectedRoute>
                <QuizReport />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
