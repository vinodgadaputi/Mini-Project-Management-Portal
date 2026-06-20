// File: frontend/src/main.jsx
// React 18 entry point — wraps the app in ThemeProvider, AuthProvider, ToastProvider.

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider }  from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/*
      BrowserRouter wraps everything so hooks like useNavigate work inside providers.
      ThemeProvider → applies dark/light class before auth so no flash.
      AuthProvider  → reads token from localStorage, uses useNavigate internally.
      ToastProvider → global toast notification state accessible anywhere.
    */}
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
