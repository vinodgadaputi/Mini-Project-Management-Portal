// c:\Users\mjhan\OneDrive\Documents\html anti\mini project\frontend\src\services\api.js
/**
 * Axios service layer.
 * TODO: connect real backend — set VITE_API_URL in .env to your server's base URL.
 * Falls back to '/api' which is proxied to http://localhost:5000 via vite.config.js.
 */

import axios from 'axios';

// ─── Axios Instance ───────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// ─── Request Interceptor ──────────────────────────────────────────────────────
// Attach Bearer token from localStorage to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ─────────────────────────────────────────────────────
// On 401 → clear stored auth data and redirect to /login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Redirect outside of React tree
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth Endpoints ───────────────────────────────────────────────────────────

/**
 * Register a new user.
 * @param {{ name: string, email: string, password: string }} data
 */
export const registerUser = async (data) => {
  const response = await api.post('/auth/register', data);
  return response.data;
};

/**
 * Login an existing user.
 * @param {{ email: string, password: string }} data
 */
export const loginUser = async (data) => {
  const response = await api.post('/auth/login', data);
  return response.data;
};

// ─── Task Endpoints ───────────────────────────────────────────────────────────

/**
 * Get paginated + filtered task list.
 * @param {{ status?: string, search?: string, sort?: string, page?: number, limit?: number }} params
 */
export const getTasks = async (params = {}) => {
  const response = await api.get('/tasks', { params });
  return response.data;
};

/**
 * Create a new task.
 * @param {{ title: string, description: string, status: string }} data
 */
export const createTask = async (data) => {
  const response = await api.post('/tasks', data);
  return response.data;
};

/**
 * Update the status of a task by ID.
 * @param {string} id   - Task ID
 * @param {string} status - New status value
 */
export const updateTaskStatus = async (id, status) => {
  const response = await api.put(`/tasks/${id}`, { status });
  return response.data;
};

/**
 * Delete a task by ID.
 * @param {string} id - Task ID
 */
export const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};

export default api;
