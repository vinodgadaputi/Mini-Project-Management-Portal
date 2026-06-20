// File: frontend/src/pages/AddTaskPage.jsx
// Create a new task — title, description (with live char count), status select.

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createTask } from '../services/api';

const STATUS_OPTIONS = ['Pending', 'In Progress'];
const TITLE_MIN = 3;
const TITLE_MAX = 100;
const DESC_MIN = 20;

/**
 * AddTaskPage — form to create a new task.
 * Redirects to the dashboard on success after a brief success toast.
 */
const AddTaskPage = () => {
  const navigate = useNavigate();

  const [title, setTitle]       = useState('');
  const [description, setDesc]  = useState('');
  const [status, setStatus]     = useState('Pending');
  const [errors, setErrors]     = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(false);

  // ── Validation ────────────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!title.trim()) {
      e.title = 'Title is required.';
    } else if (title.trim().length < TITLE_MIN) {
      e.title = `Title must be at least ${TITLE_MIN} characters.`;
    } else if (title.trim().length > TITLE_MAX) {
      e.title = `Title cannot exceed ${TITLE_MAX} characters.`;
    }
    if (!description.trim()) {
      e.description = 'Description is required.';
    } else if (description.trim().length < DESC_MIN) {
      e.description = `Description must be at least ${DESC_MIN} characters (${description.trim().length}/${DESC_MIN}).`;
    }
    return e;
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await createTask({ title: title.trim(), description: description.trim(), status });
      setSuccess(true);
      // Redirect after 1.5 s so the user can see the success banner
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      setApiError(err?.response?.data?.message || 'Failed to create task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Helpers ───────────────────────────────────────────────────────────────
  const descLen     = description.trim().length;
  const descDeficit = DESC_MIN - descLen;          // positive = need more chars
  const titleLen    = title.trim().length;

  const inputCls = (field) =>
    `w-full rounded-xl border px-4 py-3 text-sm shadow-sm outline-none transition-all duration-150
     bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100
     placeholder:text-slate-400 dark:placeholder:text-slate-500
     focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
     ${errors[field]
       ? 'border-red-400 dark:border-red-500 bg-red-50 dark:bg-red-900/10'
       : 'border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500'}`;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 px-4 py-10">
      <div className="mx-auto max-w-xl">
        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          <Link
            to="/"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500
              hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400
              dark:hover:border-indigo-600 dark:hover:text-indigo-400 transition-all"
            aria-label="Back to dashboard"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white">Add New Task</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Fill in the details below to create your task.</p>
          </div>
        </div>

        {/* Success toast */}
        {success && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700
              dark:border-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300"
          >
            <svg className="h-5 w-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Task created! Redirecting to dashboard…
          </div>
        )}

        {/* API error */}
        {apiError && (
          <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
            <svg className="mt-0.5 h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
            {apiError}
          </div>
        )}

        {/* Form card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* Title */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="task-title" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Title <span className="text-red-500">*</span>
                </label>
                <span className={`text-xs ${titleLen > TITLE_MAX ? 'text-red-500' : 'text-slate-400 dark:text-slate-500'}`}>
                  {titleLen}/{TITLE_MAX}
                </span>
              </div>
              <input
                id="task-title"
                type="text"
                placeholder="E.g. Design the landing page"
                maxLength={TITLE_MAX + 10}
                value={title}
                onChange={(e) => { setTitle(e.target.value); setErrors((p) => ({ ...p, title: '' })); }}
                className={inputCls('title')}
              />
              {errors.title && <p className="mt-1 text-xs text-red-500 dark:text-red-400">{errors.title}</p>}
            </div>

            {/* Description */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="task-description" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Description <span className="text-red-500">*</span>
                </label>
                <span className={`text-xs ${descDeficit > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
                  {descDeficit > 0 ? `${descDeficit} more chars needed` : `✓ ${descLen} chars`}
                </span>
              </div>
              <textarea
                id="task-description"
                rows={5}
                placeholder="Describe the task in detail (minimum 20 characters)…"
                value={description}
                onChange={(e) => { setDesc(e.target.value); setErrors((p) => ({ ...p, description: '' })); }}
                className={`${inputCls('description')} resize-none`}
              />
              {errors.description && <p className="mt-1 text-xs text-red-500 dark:text-red-400">{errors.description}</p>}
            </div>

            {/* Status */}
            <div>
              <label htmlFor="task-status" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Status
              </label>
              <select
                id="task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm
                  outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500
                  dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100
                  hover:border-slate-400 dark:hover:border-slate-500 transition-all duration-150"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Link
                to="/"
                className="flex-1 rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-700
                  hover:border-slate-400 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300
                  dark:hover:border-slate-500 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-slate-400"
              >
                Cancel
              </Link>

              <button
                type="submit"
                id="add-task-submit-btn"
                disabled={loading || success}
                className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200
                  dark:shadow-indigo-900/40 transition-all duration-200 hover:bg-indigo-700 hover:-translate-y-0.5
                  disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none
                  focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Creating…
                  </span>
                ) : 'Create Task'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddTaskPage;
