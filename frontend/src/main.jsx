// c:\Users\mjhan\OneDrive\Documents\html anti\mini project\frontend\src\main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/*
      BrowserRouter wraps everything so hooks like useNavigate work inside providers.
      ThemeProvider → applies dark/light class before auth so no flash.
      AuthProvider → reads token from localStorage, uses useNavigate internally.
    */}
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
