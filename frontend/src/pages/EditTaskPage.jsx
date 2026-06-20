// File: frontend/src/pages/EditTaskPage.jsx
// Edit an existing task — pre-filled form with live char counter and status select.

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getTaskById, updateTask } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

const MAX_DESC = 1000;
const STATUSES = ['Pending', 'In Progress', 'Completed'];

// ─── Status color map ─────────────────────────────────────────────────────────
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
const SaveIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

// ─── Component ────────────────────────────────────────────────────────────────
const EditTaskPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Form state
  const [form, setForm] = useState({ title: '', description: '', status: 'Pending' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchError, setFetchError] = useState('');

  // Load existing task
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getTaskById(id);
        if (!cancelled) {
          const task = data.task || data;
          setForm({
            title:       task.title       || '',
            description: task.description || '',
            status:      task.status      || 'Pending',
          });
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err?.response?.data?.message || 'Failed to load task.';
          setFetchError(msg);
          toast.error(msg);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  // ── Validation ─────────────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.title.trim())            e.title = 'Title is required.';
    else if (form.title.trim().length < 3)  e.title = 'Title must be at least 3 characters.';
    else if (form.title.length > 100)  e.title = 'Title cannot exceed 100 characters.';
    if (!form.description.trim())         e.description = 'Description is required.';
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
    setSaving(true);
    try {
      await updateTask(id, {
        title:       form.title.trim(),
        description: form.description.trim(),
        status:      form.status,
      });
      toast.success('Task updated successfully!');
      navigate('/');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update task.');
    } finally {
      setSaving(false);
    }
  };

  const set = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const descRemaining = MAX_DESC - form.description.length;
  const descColor =
    descRemaining < 50  ? 'text-red-500' :
    descRemaining < 100 ? 'text-amber-500' :
    'text-slate-400';

  const inputCls = (field) =>
    `input-base ${errors[field] ? 'input-error' : ''}`;

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">

      {/* ── Page header ── */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700/60">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="btn-ghost p-2 rounded-xl"
              aria-label="Back to dashboard"
            >
              <BackIcon />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-slate-800 dark:text-white">Edit Task</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">Update the details for your task.</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {loading ? (
          <Loader size="lg" />
        ) : fetchError ? (
          <div className="card p-8 text-center">
            <p className="text-red-500 font-medium mb-4">{fetchError}</p>
            <Link to="/" className="btn-secondary">← Back to Dashboard</Link>
          </div>
        ) : (
          <div className="card p-6 sm:p-8 animate-fade-in-up">
            <form onSubmit={handleSubmit} noValidate className="space-y-6">

              {/* Title */}
              <div>
                <label htmlFor="edit-title" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Task Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="edit-title"
                  type="text"
                  placeholder="Short, clear task title..."
                  value={form.title}
                  onChange={set('title')}
                  maxLength={100}
                  className={inputCls('title')}
                />
                <div className="flex justify-between mt-1.5">
                  {errors.title
                    ? <p className="text-xs text-red-500">{errors.title}</p>
                    : <span />}
                  <span className="text-xs text-slate-400">{form.title.length}/100</span>
                </div>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="edit-desc" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="edit-desc"
                  rows={6}
                  placeholder="Describe the task in detail (min. 20 characters)..."
                  value={form.description}
                  onChange={set('description')}
                  maxLength={MAX_DESC}
                  className={`${inputCls('description')} resize-none`}
                />
                <div className="flex justify-between mt-1.5">
                  {errors.description
                    ? <p className="text-xs text-red-500">{errors.description}</p>
                    : <span className="text-xs text-slate-400">Min. 20 characters</span>}
                  <span className={`text-xs font-mono ${descColor}`}>
                    {descRemaining} left
                  </span>
                </div>
              </div>

              {/* Status */}
              <div>
                <label htmlFor="edit-status" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Status
                </label>
                <select
                  id="edit-status"
                  value={form.status}
                  onChange={set('status')}
                  className={`input-base appearance-none cursor-pointer font-medium ${STATUS_COLOR[form.status]}`}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-700/60">
                <Link to="/" className="btn-secondary flex-1 justify-center">
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={saving}
                  id="edit-submit-btn"
                  className="btn-primary flex-1 justify-center shadow-glow"
                >
                  {saving
                    ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Saving…</>
                    : <><SaveIcon /> Save Changes</>}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};

export default EditTaskPage;
