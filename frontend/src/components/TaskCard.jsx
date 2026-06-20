// c:\Users\mjhan\OneDrive\Documents\html anti\mini project\frontend\src\components\TaskCard.jsx
import React, { useState } from 'react';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function StatusBadge({ status }) {
  const map = {
    'Pending':     'badge-pending',
    'In Progress': 'badge-inprogress',
    'Completed':   'badge-completed',
  };
  const dots = {
    'Pending':     'bg-amber-400',
    'In Progress': 'bg-blue-400',
    'Completed':   'bg-emerald-400',
  };
  return (
    <span className={map[status] || 'badge bg-slate-100 text-slate-600'}>
      <span className={`w-1.5 h-1.5 rounded-full ${dots[status] || 'bg-slate-400'} inline-block`} />
      {status}
    </span>
  );
}

// ─── Icons ────────────────────────────────────────────────────────────────────
const TrashIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <polyline points="3 6 5 6 21 6" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2" />
  </svg>
);
const CheckIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);
const CalendarIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

// ─── Component ────────────────────────────────────────────────────────────────
/**
 * TaskCard – displays a single task.
 *
 * Props:
 *  task           : { _id, title, description, status, createdAt }
 *  onStatusUpdate : (id, newStatus) => void
 *  onDelete       : (id) => void
 */
export default function TaskCard({ task, onStatusUpdate, onDelete }) {
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleMarkComplete = async () => {
    setLoadingStatus(true);
    try {
      await onStatusUpdate?.(task._id, 'Completed');
    } finally {
      setLoadingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      // Auto-dismiss confirm after 3s
      setTimeout(() => setConfirmDelete(false), 3000);
      return;
    }
    setLoadingDelete(true);
    try {
      await onDelete?.(task._id);
    } finally {
      setLoadingDelete(false);
      setConfirmDelete(false);
    }
  };

  return (
    <article className="
      card group flex flex-col h-full p-5
      hover:shadow-lg dark:hover:shadow-slate-900/60
      hover:-translate-y-1
      animate-slide-up
    ">
      {/* ── Header: Status + Date ── */}
      <div className="flex items-center justify-between mb-3">
        <StatusBadge status={task.status} />
        <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
          <CalendarIcon />
          {formatDate(task.createdAt)}
        </span>
      </div>

      {/* ── Title ── */}
      <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-2 line-clamp-2 leading-snug">
        {task.title}
      </h3>

      {/* ── Description ── */}
      <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-3 flex-1 leading-relaxed">
        {task.description || 'No description provided.'}
      </p>

      {/* ── Divider ── */}
      <div className="my-4 border-t border-slate-100 dark:border-slate-700/60" />

      {/* ── Actions ── */}
      <div className="flex items-center gap-2">
        {/* Mark Complete (hidden if already completed) */}
        {task.status !== 'Completed' && (
          <button
            onClick={handleMarkComplete}
            disabled={loadingStatus}
            className="
              flex-1 flex items-center justify-center gap-1.5
              px-3 py-2 rounded-xl text-xs font-semibold
              bg-emerald-50 dark:bg-emerald-900/20
              text-emerald-700 dark:text-emerald-400
              border border-emerald-200 dark:border-emerald-800
              hover:bg-emerald-100 dark:hover:bg-emerald-900/40
              disabled:opacity-60 disabled:cursor-not-allowed
              transition-all duration-200 active:scale-95
            "
          >
            {loadingStatus ? (
              <span className="w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
            ) : <CheckIcon />}
            Mark Complete
          </button>
        )}

        {/* Delete / Confirm */}
        <button
          onClick={handleDelete}
          disabled={loadingDelete}
          className={`
            flex items-center justify-center gap-1.5
            px-3 py-2 rounded-xl text-xs font-semibold
            transition-all duration-200 active:scale-95
            disabled:opacity-60 disabled:cursor-not-allowed
            ${confirmDelete
              ? 'bg-red-600 text-white border border-red-600 hover:bg-red-700 flex-1'
              : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/40'}
          `}
          title={confirmDelete ? 'Click again to confirm deletion' : 'Delete task'}
        >
          {loadingDelete ? (
            <span className="w-3.5 h-3.5 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
          ) : <TrashIcon />}
          {confirmDelete ? 'Confirm?' : ''}
        </button>
      </div>
    </article>
  );
}
