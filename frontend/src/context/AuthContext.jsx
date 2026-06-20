// c:\Users\mjhan\OneDrive\Documents\html anti\mini project\frontend\src\context\AuthContext.jsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../services/api';

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

// ─── Helper: decode JWT payload (no external lib) ────────────────────────────
function decodeToken(token) {
  try {
    const payload = token.split('.')[1];
    // Base64url → Base64
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const jsonStr = atob(base64);
    return JSON.parse(jsonStr);
  } catch {
    return null;
  }
}

// ─── Provider ────────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const navigate = useNavigate();

  const [token, setToken]     = useState(() => localStorage.getItem('token') || null);
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount: hydrate user from stored token
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      const decoded = decodeToken(storedToken);
      if (decoded && decoded.exp * 1000 > Date.now()) {
        setToken(storedToken);
        setUser({
          id:    decoded.id    || decoded._id   || decoded.sub,
          name:  decoded.name  || decoded.username || 'User',
          email: decoded.email || '',
        });
      } else {
        // Expired token → clear
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  /** Persist token + decode user */
  const applyToken = useCallback((newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    const decoded = decodeToken(newToken);
    if (decoded) {
      setUser({
        id:    decoded.id    || decoded._id   || decoded.sub,
        name:  decoded.name  || decoded.username || 'User',
        email: decoded.email || '',
      });
    }
  }, []);

  /**
   * Login existing user.
   * @param {string} email
   * @param {string} password
   */
  const login = useCallback(async (email, password) => {
    const data = await loginUser({ email, password });
    // API should return { token, ... }
    applyToken(data.token);
    return data;
  }, [applyToken]);

  /**
   * Register new user.
   * @param {string} name
   * @param {string} email
   * @param {string} password
   */
  const register = useCallback(async (name, email, password) => {
    const data = await registerUser({ name, email, password });
    applyToken(data.token);
    return data;
  }, [applyToken]);

  /** Clear session and navigate to /login */
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    navigate('/login');
  }, [navigate]);

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    register,
    isAuthenticated: !!token && !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;
