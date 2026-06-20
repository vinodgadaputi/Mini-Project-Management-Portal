// File: frontend/src/App.jsx
// React Router v6 route definitions. Protected routes use ProtectedRoute.

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import ProtectedRoute    from './components/ProtectedRoute';
import DashboardPage     from './pages/DashboardPage';
import AddTaskPage       from './pages/AddTaskPage';
import LoginPage         from './pages/LoginPage';
import RegisterPage      from './pages/RegisterPage';
import Loader            from './components/Loader';

/**
 * GuestRoute — redirects authenticated users away from login/register.
 * If still loading auth state, show a spinner.
 *
 * @param {{ children: React.ReactNode }} props
 */
const GuestRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <Loader size="lg" />;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return children;
};

/**
 * App — top-level route configuration.
 *
 * Routes:
 *   /           → DashboardPage  (protected)
 *   /add        → AddTaskPage    (protected)
 *   /login      → LoginPage      (guest only)
 *   /register   → RegisterPage   (guest only)
 *   *           → redirect to /
 */
const App = () => (
  <Routes>
    {/* ── Protected routes ── */}
    <Route
      path="/"
      element={
        <ProtectedRoute>
          <DashboardPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/add"
      element={
        <ProtectedRoute>
          <AddTaskPage />
        </ProtectedRoute>
      }
    />

    {/* ── Guest-only routes ── */}
    <Route
      path="/login"
      element={
        <GuestRoute>
          <LoginPage />
        </GuestRoute>
      }
    />
    <Route
      path="/register"
      element={
        <GuestRoute>
          <RegisterPage />
        </GuestRoute>
      }
    />

    {/* ── Catch-all → home ── */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
