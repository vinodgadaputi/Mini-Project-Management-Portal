// File: frontend/src/context/ToastContext.jsx
// Global toast notification state — wrap the app with <ToastProvider> then
// call useToast() from any component to show notifications.

import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

const ToastContext = createContext(null);

let _idCounter = 0;

/**
 * ToastProvider — wraps the app and exposes addToast / removeToast via context.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  /** Remove a toast by its unique id */
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  /**
   * Add a new toast notification.
   * @param {Object} opts
   * @param {'success'|'error'|'warning'|'info'} opts.type
   * @param {string} opts.message
   * @param {number} [opts.duration=4000]  — auto-dismiss delay in ms
   */
  const addToast = useCallback(({ type = 'info', message, duration = 4000 }) => {
    const id = ++_idCounter;
    setToasts((prev) => [...prev, { id, type, message, duration }]);

    if (duration > 0) {
      setTimeout(() => removeToast(id), duration);
    }

    return id;
  }, [removeToast]);

  // Convenience helpers
  const toast = {
    success: (msg, dur) => addToast({ type: 'success', message: msg, duration: dur }),
    error:   (msg, dur) => addToast({ type: 'error',   message: msg, duration: dur }),
    warning: (msg, dur) => addToast({ type: 'warning', message: msg, duration: dur }),
    info:    (msg, dur) => addToast({ type: 'info',    message: msg, duration: dur }),
  };

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, toast }}>
      {children}
    </ToastContext.Provider>
  );
}

/** Hook to consume the toast context */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
