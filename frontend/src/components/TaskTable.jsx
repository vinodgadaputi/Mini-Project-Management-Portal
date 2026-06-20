// File: frontend/src/components/TaskTable.jsx
// Desktop table view of tasks — hidden on mobile, shown on md+ screens.

import React, { useState } from 'react';

/** Status badge with color-coding */
const StatusBadge = ({ status }) => {
  const styles = {
    Pending: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700',
    'In Progress': 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-700',
    Completed: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700',
  };

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[status] || ''}`}>
      {status}
    </span>
  );
};

/**
 * TaskTable — alternate table view for task list on desktop.
 *
 * @param {{ tasks: object[], onStatusUpdate: Function, onDelete: Function }} props
 */
const TaskTable = ({ tasks = [], onStatusUpdate, onDelete }) => {
  const [actionLoading, setActionLoading] = useState({}); // { [taskId]: 'complete'|'delete' }

  /**
   * Formats an ISO date string into a human-readable format.
   * @param {string} dateStr
   * @returns {string}
   */
  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  const handleComplete = async (task) => {
    setActionLoading((prev) => ({ ...prev, [task._id]: 'complete' }));
    try {
      await onStatusUpdate(task._id, 'Completed');
    } finally {
      setActionLoading((prev) => { const n = { ...prev }; delete n[task._id]; return n; });
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    setActionLoading((prev) => ({ ...prev, [task._id]: 'delete' }));
    try {
      await onDelete(task._id);
    } finally {
      setActionLoading((prev) => { const n = { ...prev }; delete n[task._id]; return n; });
    }
  };

  if (!tasks.length) return null;

  return (
    // Hidden on mobile, visible on medium+ screens
    <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
        <thead className="bg-slate-50 dark:bg-slate-800 sticky top-0 z-10">
          <tr>
            {['Title', 'Description', 'Status', 'Created', 'Actions'].map((col) => (
              <th
                key={col}
                scope="col"
                className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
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
                className={`transition-colors duration-150 ${
                  idx % 2 === 0
                    ? 'bg-white dark:bg-slate-900'
                    : 'bg-slate-50/50 dark:bg-slate-800/40'
                } hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10`}
              >
                {/* Title */}
                <td className="max-w-[180px] px-5 py-4">
                  <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {task.title}
                  </p>
                </td>

                {/* Description */}
                <td className="max-w-[260px] px-5 py-4">
                  <p className="line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                    {task.description}
                  </p>
                </td>

                {/* Status */}
                <td className="px-5 py-4">
                  <StatusBadge status={task.status} />
                </td>

                {/* Date */}
                <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500 dark:text-slate-400">
                  {formatDate(task.createdAt)}
                </td>

                {/* Actions */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    {/* Mark Complete */}
                    {task.status !== 'Completed' && (
                      <button
                        onClick={() => handleComplete(task)}
                        disabled={!!loading}
                        title="Mark as Completed"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700
                          hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 dark:hover:bg-emerald-900/60
                          transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading === 'complete' ? (
                          <svg className="h-3 w-3 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                          </svg>
                        ) : (
                          <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                        Complete
                      </button>
                    )}

                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(task)}
                      disabled={!!loading}
                      title="Delete task"
                      className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600
                        hover:bg-red-100 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/60
                        transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading === 'delete' ? (
                        <svg className="h-3 w-3 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                        </svg>
                      ) : (
                        <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      )}
                      Delete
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
