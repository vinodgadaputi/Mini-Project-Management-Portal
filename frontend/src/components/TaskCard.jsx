// File: frontend/src/components/TaskCard.jsx
// Rich task card with coloured accent border, status dropdown, Edit + Delete actions.

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ─── Helpers ─────────────────────────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS = {
  'Pending':     { badge: 'badge-pending',    border: 'border-l-amber-400',   dot: 'bg-amber-400' },
  'In Progress': { badge: 'badge-inprogress', border: 'border-l-blue-400',    dot: 'bg-blue-400' },
  'Completed':   { badge: 'badge-completed',  border: 'border-l-emerald-400', dot: 'bg-emerald-400' },
};

const ALL_STATUSES = ['Pending', 'In Progress', 'Completed'];

// ─── Icons ────────────────────────────────────────────────────────────────────
const EditIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);
const TrashIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <polyline points="3 6 5 6 21 6" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2" />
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
const ChevronDown = () => (
  <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
  </svg>
);

// ─── Status Dropdown ──────────────────────────────────────────────────────────
function StatusDropdown({ currentStatus, onStatusChange, loading }) {
  const [open, setOpen] = useState(false);
  const cfg = STATUS[currentStatus] || STATUS['Pending'];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={loading}
        className={`${cfg.badge} flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition-opacity`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} inline-block`} />
        {currentStatus}
        {loading
          ? <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
          : <ChevronDown />
        }
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          {/* Dropdown */}
          <div className="absolute left-0 top-full mt-1.5 z-20 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg overflow-hidden animate-scale-in">
            {ALL_STATUSES.map((s) => {
              const c = STATUS[s];
              return (
                <button
                  key={s}
                  onClick={() => { setOpen(false); if (s !== currentStatus) onStatusChange(s); }}
                  className={`
                    w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-left
                    transition-colors hover:bg-slate-50 dark:hover:bg-slate-700
                    ${s === currentStatus ? 'bg-slate-50 dark:bg-slate-700/60' : ''}
                  `}
                >
                  <span className={`w-2 h-2 rounded-full ${c.dot} flex-shrink-0`} />
                  <span className="text-slate-700 dark:text-slate-200">{s}</span>
                  {s === currentStatus && (
                    <svg className="w-3 h-3 ml-auto text-primary-500" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// ─── TaskCard ─────────────────────────────────────────────────────────────────
/**
 * TaskCard — displays a single task with edit/delete/status actions.
 * Props:
 *   task           : { _id, title, description, status, createdAt }
 *   onStatusUpdate : (id, newStatus) => void
 *   onDelete       : (id) => void
 */
export default function TaskCard({ task, onStatusUpdate, onDelete }) {
  const navigate = useNavigate();
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [shaking, setShaking] = useState(false);

  const cfg = STATUS[task.status] || STATUS['Pending'];

  const handleStatusChange = async (newStatus) => {
    setLoadingStatus(true);
    try { await onStatusUpdate?.(task._id, newStatus); }
    finally { setLoadingStatus(false); }
  };

  const handleDeleteClick = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
      setTimeout(() => setConfirmDelete(false), 3500);
      return;
    }
    setLoadingDelete(true);
    onDelete?.(task._id).finally(() => {
      setLoadingDelete(false);
      setConfirmDelete(false);
    });
  };

  return (
    <article
      className={`
        card group flex flex-col h-full
        border-l-4 ${cfg.border}
        hover:shadow-card-hover dark:hover:shadow-slate-900/80
        hover:-translate-y-1.5 hover:shadow-glow-sm
        animate-fade-in-up
        ${shaking ? 'animate-shake' : ''}
      `}
    >
      {/* ── Top: Status Dropdown + Date ── */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <StatusDropdown
          currentStatus={task.status}
          onStatusChange={handleStatusChange}
          loading={loadingStatus}
        />
        <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
          <CalendarIcon />
          {formatDate(task.createdAt)}
        </span>
      </div>

      {/* ── Title ── */}
      <h3 className="px-5 text-base font-semibold text-slate-800 dark:text-slate-100 line-clamp-2 leading-snug">
        {task.title}
      </h3>

      {/* ── Description ── */}
      <p className="px-5 mt-2 text-sm text-slate-500 dark:text-slate-400 line-clamp-3 flex-1 leading-relaxed">
        {task.description || 'No description provided.'}
      </p>

      {/* ── Divider ── */}
      <div className="mx-5 my-4 border-t border-slate-100 dark:border-slate-700/60" />

      {/* ── Actions ── */}
      <div className="flex items-center gap-2 px-5 pb-5">
        {/* Edit button */}
        <button
          onClick={() => navigate(`/edit/${task._id}`)}
          className="
            flex items-center justify-center gap-1.5
            px-3 py-2 rounded-xl text-xs font-semibold
            bg-primary-50 dark:bg-primary-900/20
            text-primary-700 dark:text-primary-400
            border border-primary-200 dark:border-primary-800
            hover:bg-primary-100 dark:hover:bg-primary-900/40
            transition-all duration-200 active:scale-95
          "
          title="Edit task"
        >
          <EditIcon />
          Edit
        </button>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Delete / Confirm */}
        <button
          onClick={handleDeleteClick}
          disabled={loadingDelete}
          className={`
            flex items-center justify-center gap-1.5
            px-3 py-2 rounded-xl text-xs font-semibold
            transition-all duration-200 active:scale-95
            disabled:opacity-60 disabled:cursor-not-allowed
            ${confirmDelete
              ? 'bg-red-600 text-white border border-red-600 hover:bg-red-700 pl-3 pr-3'
              : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/40'}
          `}
          title={confirmDelete ? 'Click again to confirm deletion' : 'Delete task'}
        >
          {loadingDelete
            ? <span className="w-3.5 h-3.5 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
            : <TrashIcon />}
          {confirmDelete ? 'Confirm?' : ''}
        </button>
      </div>
    </article>
  );
}
