// File: frontend/src/components/Pagination.jsx
// Pagination controls — previous/next buttons and up to 5 page number buttons.

import React from 'react';

/**
 * Generates an array of page numbers to display around the current page.
 * Shows at most 5 page numbers with ellipsis logic.
 *
 * @param {number} currentPage
 * @param {number} totalPages
 * @returns {(number|string)[]}
 */
function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [];

  if (currentPage <= 3) {
    pages.push(1, 2, 3, 4, '…', totalPages);
  } else if (currentPage >= totalPages - 2) {
    pages.push(1, '…', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
  } else {
    pages.push(1, '…', currentPage - 1, currentPage, currentPage + 1, '…', totalPages);
  }

  return pages;
}

/**
 * Pagination component with previous/next buttons and numeric page buttons.
 *
 * @param {{ currentPage: number, totalPages: number, onPageChange: (page: number) => void }} props
 */
const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  // Don't render if there's only one page or none
  if (!totalPages || totalPages <= 1) return null;

  const pageNumbers = getPageNumbers(currentPage, totalPages);

  const btnBase =
    'flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1';

  const btnActive =
    'bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-indigo-900';

  const btnInactive =
    'bg-white text-slate-700 border border-slate-200 hover:border-indigo-400 hover:text-indigo-600 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600 dark:hover:border-indigo-500 dark:hover:text-indigo-400';

  const btnDisabled =
    'opacity-40 cursor-not-allowed bg-white border border-slate-200 text-slate-400 dark:bg-slate-800 dark:border-slate-700';

  return (
    <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
      {/* Page count label */}
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Page <span className="font-semibold text-slate-700 dark:text-slate-200">{currentPage}</span> of{' '}
        <span className="font-semibold text-slate-700 dark:text-slate-200">{totalPages}</span>
      </p>

      {/* Controls */}
      <nav aria-label="Pagination" className="flex items-center gap-1.5">
        {/* Previous */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
          className={`${btnBase} ${currentPage === 1 ? btnDisabled : btnInactive} px-3 w-auto gap-1`}
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span className="hidden sm:inline">Prev</span>
        </button>

        {/* Page numbers */}
        {pageNumbers.map((page, idx) =>
          page === '…' ? (
            <span
              key={`ellipsis-${idx}`}
              className="flex h-9 w-9 items-center justify-center text-sm text-slate-400 dark:text-slate-500"
            >
              …
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              aria-label={`Page ${page}`}
              aria-current={page === currentPage ? 'page' : undefined}
              className={`${btnBase} ${page === currentPage ? btnActive : btnInactive}`}
            >
              {page}
            </button>
          )
        )}

        {/* Next */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
          className={`${btnBase} ${currentPage === totalPages ? btnDisabled : btnInactive} px-3 w-auto gap-1`}
        >
          <span className="hidden sm:inline">Next</span>
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </nav>
    </div>
  );
};

export default Pagination;
