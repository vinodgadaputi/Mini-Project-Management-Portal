// File: frontend/src/App.jsx
// React Router v6 route definitions. Protected routes use ProtectedRoute.
// Toast component rendered globally here so it works on every page.

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import ProtectedRoute from './components/ProtectedRoute';
import Toast         from './components/Toast';
import DashboardPage from './pages/DashboardPage';
import AddTaskPage   from './pages/AddTaskPage';
import EditTaskPage  from './pages/EditTaskPage';
import LoginPage     from './pages/LoginPage';
import RegisterPage  from './pages/RegisterPage';
import Loader        from './components/Loader';

/**
 * GuestRoute — redirects authenticated users away from login/register.
 * While auth state is loading, shows a full-screen spinner.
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
 *   /edit/:id   → EditTaskPage   (protected)
 *   /login      → LoginPage      (guest only)
 *   /register   → RegisterPage   (guest only)
 *   *           → redirect to /
 */
const App = () => (
  <>
    {/* Global toast notifications — sits above all content */}
    <Toast />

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
      <Route
        path="/edit/:id"
        element={
          <ProtectedRoute>
            <EditTaskPage />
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
  </>
);

export default App;
