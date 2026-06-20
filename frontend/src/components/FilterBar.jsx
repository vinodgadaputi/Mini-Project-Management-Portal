// c:\Users\mjhan\OneDrive\Documents\html anti\mini project\frontend\src\components\FilterBar.jsx
import React, { useState, useEffect, useRef } from 'react';

// ─── Icons ────────────────────────────────────────────────────────────────────
const SearchIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8" />
    <path strokeLinecap="round" d="M21 21l-4.35-4.35" />
  </svg>
);
const FilterIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
  </svg>
);
const SortIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
  </svg>
);
const XIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// ─── Status options ───────────────────────────────────────────────────────────
const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'Pending', label: 'Pending' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Completed', label: 'Completed' },
];

/**
 * FilterBar – search, status filter, sort toggle, reset.
 *
 * Props:
 *  filters        : { status: string, search: string, sort: string }
 *  onFilterChange : (key, value) => void
 *  onReset        : () => void
 */
export default function FilterBar({ filters = {}, onFilterChange, onReset }) {
  const { status = '', search = '', sort = 'desc' } = filters;

  // Local search state with debounce
  const [localSearch, setLocalSearch] = useState(search);
  const debounceRef = useRef(null);

  // Sync local search → parent with 400ms debounce
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onFilterChange?.('search', localSearch);
    }, 400);
    return () => clearTimeout(debounceRef.current);
  }, [localSearch]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync if parent resets
  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  const hasFilters = status !== '' || search !== '' || sort !== 'desc';

  const handleSortToggle = () => {
    onFilterChange?.('sort', sort === 'desc' ? 'asc' : 'desc');
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center animate-fade-in">
      {/* ── Search input ── */}
      <div className="relative flex-1 min-w-0">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none">
          <SearchIcon />
        </span>
        <input
          type="search"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Search tasks…"
          className="input-base pl-9 pr-4"
          aria-label="Search tasks"
        />
      </div>

      {/* ── Status filter ── */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none">
          <FilterIcon />
        </span>
        <select
          value={status}
          onChange={(e) => onFilterChange?.('status', e.target.value)}
          className="input-base pl-9 pr-8 appearance-none cursor-pointer min-w-[160px]"
          aria-label="Filter by status"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        {/* Chevron */}
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </div>

      {/* ── Sort toggle ── */}
      <button
        onClick={handleSortToggle}
        className={`
          flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium
          border transition-all duration-200 whitespace-nowrap
          ${sort === 'asc'
            ? 'bg-primary-50 border-primary-200 text-primary-700 dark:bg-primary-900/30 dark:border-primary-700 dark:text-primary-300'
            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60'}
        `}
        aria-label={`Sort ${sort === 'desc' ? 'oldest first' : 'newest first'}`}
      >
        <SortIcon />
        {sort === 'desc' ? 'Newest First' : 'Oldest First'}
      </button>

      {/* ── Reset button (only when filters active) ── */}
      {hasFilters && (
        <button
          onClick={() => {
            setLocalSearch('');
            onReset?.();
          }}
          className="
            flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium
            text-red-600 dark:text-red-400
            bg-red-50 dark:bg-red-900/20
            border border-red-200 dark:border-red-800
            hover:bg-red-100 dark:hover:bg-red-900/40
            transition-all duration-200 whitespace-nowrap
          "
          aria-label="Reset all filters"
        >
          <XIcon /> Reset
        </button>
      )}
    </div>
  );
}
