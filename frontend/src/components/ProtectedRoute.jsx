// c:\Users\mjhan\OneDrive\Documents\html anti\mini project\frontend\src\components\ProtectedRoute.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

/**
 * ProtectedRoute – wraps private routes.
 *
 * Usage with React Router v6 layout routes:
 *   <Route element={<ProtectedRoute />}>
 *     <Route path="/" element={<Dashboard />} />
 *   </Route>
 *
 * Or with children prop:
 *   <ProtectedRoute><MyPage /></ProtectedRoute>
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  // Show spinner while auth state is being restored from localStorage
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <Loader size="lg" label="Authenticating…" />
      </div>
    );
  }

  // Not authenticated → redirect to login, preserving attempted URL
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Render nested routes (Outlet) or explicit children
  return children ? <>{children}</> : <Outlet />;
}
