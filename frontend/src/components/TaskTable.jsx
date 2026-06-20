// File: frontend/src/components/TaskTable.jsx
// Premium desktop table view with Edit, status update, and delete actions.

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ─── Status badge ─────────────────────────────────────────────────────────────
const STATUS_STYLES = {
  'Pending':     'bg-amber-100   text-amber-700   border-amber-200   dark:bg-amber-900/40   dark:text-amber-300   dark:border-amber-700',
  'In Progress': 'bg-blue-100    text-blue-700    border-blue-200    dark:bg-blue-900/40    dark:text-blue-300    dark:border-blue-700',
  'Completed':   'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700',
};
const STATUS_DOT = {
  'Pending':     'bg-amber-400',
  'In Progress': 'bg-blue-400',
  'Completed':   'bg-emerald-400',
};

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status] || ''}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[status] || 'bg-slate-400'}`} />
      {status}
    </span>
  );
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// ─── TaskTable ────────────────────────────────────────────────────────────────
/**
 * TaskTable — alternate table view for task list on medium+ screens.
 * Props: tasks, onStatusUpdate, onDelete
 */
const TaskTable = ({ tasks = [], onStatusUpdate, onDelete }) => {
  const navigate = useNavigate();
  const [actionLoading, setActionLoading] = useState({});

  if (!tasks.length) return null;

  const setLoading = (id, action) =>
    setActionLoading((prev) => ({ ...prev, [id]: action }));
  const clearLoading = (id) =>
    setActionLoading((prev) => { const n = { ...prev }; delete n[id]; return n; });

  const handleComplete = async (task) => {
    setLoading(task._id, 'complete');
    try { await onStatusUpdate(task._id, 'Completed'); }
    finally { clearLoading(task._id); }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    setLoading(task._id, 'delete');
    try { await onDelete(task._id); }
    finally { clearLoading(task._id); }
  };

  const Spinner = () => (
    <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin inline-block" />
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
        <thead className="bg-slate-50 dark:bg-slate-800/80">
          <tr>
            {['#', 'Title', 'Description', 'Status', 'Created', 'Actions'].map((col) => (
              <th
                key={col}
                scope="col"
                className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 bg-white dark:bg-slate-900">
          {tasks.map((task, idx) => {
            const loading = actionLoading[task._id];
            return (
              <tr
                key={task._id}
                className={`
                  transition-colors duration-150
                  ${idx % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/40 dark:bg-slate-800/30'}
                  hover:bg-primary-50/40 dark:hover:bg-primary-900/10
                `}
              >
                {/* Row number */}
                <td className="px-4 py-4 text-xs font-mono text-slate-400">{idx + 1}</td>

                {/* Title */}
                <td className="max-w-[180px] px-4 py-4">
                  <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {task.title}
                  </p>
                </td>

                {/* Description */}
                <td className="max-w-[260px] px-4 py-4">
                  <p className="line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                    {task.description}
                  </p>
                </td>

                {/* Status */}
                <td className="px-4 py-4">
                  <StatusBadge status={task.status} />
                </td>

                {/* Date */}
                <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                  {formatDate(task.createdAt)}
                </td>

                {/* Actions */}
                <td className="px-4 py-4">
                  <div className="flex items-center gap-1.5">
                    {/* Edit */}
                    <button
                      onClick={() => navigate(`/edit/${task._id}`)}
                      disabled={!!loading}
                      title="Edit task"
                      className="inline-flex items-center gap-1 rounded-lg bg-primary-50 dark:bg-primary-900/30 px-2.5 py-1.5 text-xs font-medium text-primary-700 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors disabled:opacity-50"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Edit
                    </button>

                    {/* Mark Complete */}
                    {task.status !== 'Completed' && (
                      <button
                        onClick={() => handleComplete(task)}
                        disabled={!!loading}
                        title="Mark as Completed"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors disabled:opacity-50"
                      >
                        {loading === 'complete' ? <Spinner /> : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                        Done
                      </button>
                    )}

                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(task)}
                      disabled={!!loading}
                      title="Delete task"
                      className="inline-flex items-center gap-1 rounded-lg bg-red-50 dark:bg-red-900/30 px-2.5 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors disabled:opacity-50"
                    >
                      {loading === 'delete' ? <Spinner /> : (
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      )}
                      Del
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default TaskTable;
