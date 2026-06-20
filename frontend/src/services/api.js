// c:\Users\mjhan\OneDrive\Documents\html anti\mini project\frontend\src\services\api.js
/**
 * Axios service layer.
 * Falls back to '/api' which is proxied to http://localhost:5000 via vite.config.js.
 */

import axios from 'axios';

// ─── Axios Instance ───────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// ─── Request Interceptor ──────────────────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ─────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth Endpoints ───────────────────────────────────────────────────────────

/** Register a new user. */
export const registerUser = async (data) => {
  const response = await api.post('/auth/register', data);
  return response.data;
};

/** Login an existing user. */
export const loginUser = async (data) => {
  const response = await api.post('/auth/login', data);
  return response.data;
};

// ─── Task Endpoints ───────────────────────────────────────────────────────────

/** Get paginated + filtered task list. */
export const getTasks = async (params = {}) => {
  const response = await api.get('/tasks', { params });
  return response.data;
};

/** Get a single task by ID. */
export const getTaskById = async (id) => {
  const response = await api.get(`/tasks/${id}`);
  return response.data;
};

/** Create a new task. */
export const createTask = async (data) => {
  const response = await api.post('/tasks', data);
  return response.data;
};

/**
 * Full update of a task by ID (title, description, status).
 * Used by EditTaskPage.
 */
export const updateTask = async (id, data) => {
  const response = await api.put(`/tasks/${id}`, data);
  return response.data;
};

/** Update only the status of a task by ID. */
export const updateTaskStatus = async (id, status) => {
  const response = await api.put(`/tasks/${id}`, { status });
  return response.data;
};

/** Delete a task by ID. */
export const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};

export default api;
