// File: frontend/src/components/EmptyState.jsx
// Shown when the task list is empty — includes an SVG illustration and CTAs.

import React from 'react';
import { Link } from 'react-router-dom';

/**
 * EmptyState component displayed when no tasks match the current filters.
 *
 * @param {{ hasFilters: boolean, onClearFilters: () => void }} props
 */
const EmptyState = ({ hasFilters = false, onClearFilters }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      {/* Inline SVG — clipboard with checklist */}
      <svg
        className="mb-6 h-40 w-40 text-indigo-300 dark:text-indigo-700"
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Clipboard body */}
        <rect x="40" y="30" width="120" height="150" rx="12" fill="currentColor" fillOpacity="0.15" />
        <rect x="40" y="30" width="120" height="150" rx="12" stroke="currentColor" strokeWidth="4" />
        {/* Clipboard clip */}
        <rect x="75" y="18" width="50" height="28" rx="8" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="3" />
        {/* Check lines */}
        <line x1="65" y1="80" x2="135" y2="80" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <line x1="65" y1="105" x2="135" y2="105" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <line x1="65" y1="130" x2="110" y2="130" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        {/* Check mark on first line */}
        <polyline points="65,72 72,79 85,66" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>

      {/* Primary message */}
      <h3 className="mb-2 text-2xl font-bold text-slate-700 dark:text-slate-200">
        {hasFilters ? 'No tasks match your filters' : 'No tasks yet'}
      </h3>

      {/* Secondary message */}
      <p className="mb-8 max-w-sm text-slate-500 dark:text-slate-400">
        {hasFilters
          ? 'Try adjusting your search or status filter to find what you are looking for.'
          : 'You have a clean slate! Create your first task to get started.'}
      </p>

      {/* CTAs */}
      <div className="flex flex-col gap-3 sm:flex-row">
        {/* Always show Add Task button */}
        <Link
          to="/add"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg
            transition-all duration-200 hover:bg-indigo-700 hover:shadow-indigo-200 dark:hover:shadow-indigo-900 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {hasFilters ? 'Add New Task' : 'Add Your First Task'}
        </Link>

        {/* Show Clear Filters button only when filters are active */}
        {hasFilters && onClearFilters && (
          <button
            onClick={onClearFilters}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-6 py-3 text-sm font-semibold
              text-slate-700 transition-all duration-200 hover:border-indigo-400 hover:text-indigo-600
              dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-indigo-500 dark:hover:text-indigo-400
              focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
};

export default EmptyState;
