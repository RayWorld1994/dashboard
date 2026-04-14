// src/App.tsx
//
// This is the root of the React app.
//
// BrowserRouter  — enables client-side routing (URL changes without page reloads)
// AuthProvider   — makes the token available to every component in the tree
// Routes/Route   — maps URL paths to page components
// ProtectedRoute — wraps pages that require authentication

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";

export default function App() {
  return (
    // BrowserRouter must wrap everything that uses routing hooks (useNavigate, Link, etc.)
    <BrowserRouter>
      {/* AuthProvider must wrap everything that uses useAuth() */}
      <AuthProvider>
        <Routes>
          {/* Redirect the root "/" to "/login" */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Public routes — anyone can visit these */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected route — only accessible when logged in */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
