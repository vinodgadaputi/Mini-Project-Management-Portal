// File: frontend/src/pages/AddTaskPage.jsx
// Create a new task with live char counter, status select, toast notifications.

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createTask } from '../services/api';
import { useToast } from '../context/ToastContext';

const MAX_DESC = 1000;
const STATUSES = ['Pending', 'In Progress', 'Completed'];

const STATUS_COLOR = {
  'Pending':     'text-amber-600   dark:text-amber-400',
  'In Progress': 'text-blue-600    dark:text-blue-400',
  'Completed':   'text-emerald-600 dark:text-emerald-400',
};

// ─── Icons ────────────────────────────────────────────────────────────────────
const BackIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
  </svg>
);
const PlusIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
  </svg>
);

// ─── Component ────────────────────────────────────────────────────────────────
const AddTaskPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [form, setForm] = useState({ title: '', description: '', status: 'Pending' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const descRemaining = MAX_DESC - form.description.length;
  const descColor =
    descRemaining < 50  ? 'text-red-500' :
    descRemaining < 100 ? 'text-amber-500' :
    'text-slate-400';

  // ── Validation ─────────────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.title.trim())           e.title = 'Title is required.';
    else if (form.title.trim().length < 3) e.title = 'Title must be at least 3 characters.';
    else if (form.title.length > 100) e.title = 'Title cannot exceed 100 characters.';
    if (!form.description.trim())     e.description = 'Description is required.';
    else if (form.description.trim().length < 20) e.description = 'Description must be at least 20 characters.';
    return e;
  };

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await createTask({
        title:       form.title.trim(),
        description: form.description.trim(),
        status:      form.status,
      });
      toast.success('Task created successfully! 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const inputCls = (field) => `input-base ${errors[field] ? 'input-error' : ''}`;

  const FieldError = ({ msg }) => msg ? (
    <p className="mt-1.5 text-xs text-red-500 dark:text-red-400 flex items-center gap-1">
      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
      {msg}
    </p>
  ) : null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">

      {/* ── Page header ── */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700/60">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex items-center gap-3">
            <Link to="/" className="btn-ghost p-2 rounded-xl" aria-label="Back to dashboard">
              <BackIcon />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-slate-800 dark:text-white">Create New Task</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">Add a task to your project board.</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Form ── */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card p-6 sm:p-8 animate-fade-in-up">

          {/* Tips banner */}
          <div className="flex items-start gap-3 rounded-xl bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800/40 px-4 py-3 mb-7">
            <svg className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-primary-700 dark:text-primary-300">
              Give your task a clear title and a detailed description (min. 20 chars) to make it easy to track.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-6">

            {/* Title */}
            <div>
              <label htmlFor="add-title" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Task Title <span className="text-red-500">*</span>
              </label>
              <input
                id="add-title"
                type="text"
                placeholder="Short, clear task title..."
                value={form.title}
                onChange={set('title')}
                maxLength={100}
                className={inputCls('title')}
              />
              <div className="flex justify-between mt-1.5">
                <FieldError msg={errors.title} />
                <span className="text-xs text-slate-400 ml-auto">{form.title.length}/100</span>
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="add-desc" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="add-desc"
                rows={6}
                placeholder="Describe the task in detail (min. 20 characters)..."
                value={form.description}
                onChange={set('description')}
                maxLength={MAX_DESC}
                className={`${inputCls('description')} resize-none`}
              />
              <div className="flex justify-between items-start mt-1.5">
                <FieldError msg={errors.description} />
                <span className={`text-xs font-mono ml-auto ${descColor}`}>
                  {descRemaining} left
                </span>
              </div>
            </div>

            {/* Status */}
            <div>
              <label htmlFor="add-status" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Initial Status
              </label>
              <select
                id="add-status"
                value={form.status}
                onChange={set('status')}
                className={`input-base appearance-none cursor-pointer font-medium ${STATUS_COLOR[form.status]}`}
              >
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-700/60">
              <Link to="/" className="btn-secondary flex-1 justify-center">
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading}
                id="add-task-submit-btn"
                className="btn-primary flex-1 justify-center shadow-glow"
              >
                {loading
                  ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Creating…</>
                  : <><PlusIcon /> Create Task</>}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default AddTaskPage;
