// File: frontend/src/components/EmptyState.jsx
// Premium empty state with animated floating illustration and CTA buttons.

import React from 'react';
import { Link } from 'react-router-dom';

/**
 * EmptyState — shown when no tasks match current filters or board is empty.
 * @param {{ hasFilters: boolean, onClearFilters: () => void }} props
 */
const EmptyState = ({ hasFilters = false, onClearFilters }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">

      {/* Animated floating illustration */}
      <div className="relative mb-8 animate-float">
        {/* Outer glow ring */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-300/30 to-violet-300/30 blur-2xl scale-150" />
        {/* Icon container */}
        <div className="relative w-36 h-36 rounded-3xl bg-gradient-to-br from-primary-50 to-violet-50 dark:from-primary-950/60 dark:to-violet-950/60 border border-primary-100 dark:border-primary-800/40 flex items-center justify-center shadow-glow-sm">
          {hasFilters ? (
            /* Funnel / search icon for filtered empty state */
            <svg className="w-16 h-16 text-primary-300 dark:text-primary-600" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          ) : (
            /* Clipboard checklist for empty board */
            <svg className="w-16 h-16 text-primary-300 dark:text-primary-600" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          )}
        </div>

        {/* Floating decorative dots */}
        <div className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-primary-400 dark:bg-primary-600 opacity-60 animate-pulse-soft" />
        <div className="absolute -bottom-1 -left-3 w-3 h-3 rounded-full bg-violet-400 dark:bg-violet-600 opacity-40 animate-pulse-soft" style={{ animationDelay: '0.5s' }} />
      </div>

      {/* Heading */}
      <h3 className="mb-3 text-2xl font-extrabold text-slate-800 dark:text-slate-100">
        {hasFilters ? 'No tasks match your filters' : 'Your workspace is empty'}
      </h3>

      {/* Subtext */}
      <p className="mb-8 max-w-sm text-slate-500 dark:text-slate-400 text-balance leading-relaxed">
        {hasFilters
          ? 'Try adjusting your search or status filter to find what you\'re looking for.'
          : 'Ready to get productive? Create your first task and start tracking your work.'}
      </p>

      {/* CTA buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <Link to="/add" className="btn-primary shadow-glow">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          {hasFilters ? 'Add New Task' : 'Create First Task'}
        </Link>

        {hasFilters && onClearFilters && (
          <button onClick={onClearFilters} className="btn-secondary">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
};

export default EmptyState;
