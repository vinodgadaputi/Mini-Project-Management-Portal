// File: frontend/src/pages/DashboardPage.jsx
// Main dashboard — fetches tasks with filters, renders stats, cards, pagination.

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getTasks, updateTaskStatus, deleteTask } from '../services/api';
import Navbar from '../components/Navbar';
import StatsBar from '../components/StatsBar';
import FilterBar from '../components/FilterBar';
import TaskCard from '../components/TaskCard';
import TaskTable from '../components/TaskTable';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';

const PAGE_LIMIT = 9; // 3-column grid on desktop

/**
 * DashboardPage — the main authenticated view.
 * Manages all task fetching, filtering, sorting, and pagination state.
 */
const DashboardPage = () => {
  const { user } = useAuth();

  // ── Task state ────────────────────────────────────────────────────────────
  const [tasks, setTasks]   = useState([]);
  const [stats, setStats]   = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [total, setTotal]   = useState(0);
  const [pages, setPages]   = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  // ── Filter + pagination state ──────────────────────────────────────────────
  const [filters, setFilters] = useState({ status: '', search: '', sort: 'desc' });
  const [page, setPage]       = useState(1);

  // ── Derived flag: are any filters active? ─────────────────────────────────
  const hasFilters = Boolean(filters.status || filters.search);

  // ── Fetch tasks ───────────────────────────────────────────────────────────
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: PAGE_LIMIT,
        sort: filters.sort,
        ...(filters.status && { status: filters.status }),
        ...(filters.search && { search: filters.search }),
      };
      const data = await getTasks(params);
      setTasks(data.tasks || []);
      setStats(data.stats || { total: 0, pending: 0, inProgress: 0, completed: 0 });
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  // Re-fetch whenever page or filters change
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [filters]);

  // ── Action handlers ───────────────────────────────────────────────────────

  /** Mark a task as Completed */
  const handleStatusUpdate = async (taskId, newStatus) => {
    try {
      await updateTaskStatus(taskId, newStatus);
      await fetchTasks(); // Refetch to update stats
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update task status.');
    }
  };

  /** Delete a task permanently */
  const handleDelete = async (taskId) => {
    try {
      await deleteTask(taskId);
      // If we deleted the last item on a non-first page, go back one page
      if (tasks.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        await fetchTasks();
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete task.');
    }
  };

  /** Reset all active filters */
  const handleClearFilters = () => {
    setFilters({ status: '', search: '', sort: 'desc' });
    setPage(1);
  };

  /** Update a single filter key without clobbering others */
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">
            Welcome back,{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              {user?.name?.split(' ')[0] || 'there'}
            </span>{' '}
            👋
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {total > 0
              ? `You have ${stats.pending} pending and ${stats.inProgress} in-progress task${stats.inProgress !== 1 ? 's' : ''}.`
              : 'Your task list is empty. Create your first task to get started!'}
          </p>
        </div>

        {/* Stats bar */}
        <div className="mb-6">
          <StatsBar stats={stats} />
        </div>

        {/* Filter bar */}
        <div className="mb-6">
          <FilterBar
            filters={filters}
            onFilterChange={(key, val) => handleFilterChange(key, val)}
            onReset={handleClearFilters}
          />
        </div>

        {/* API error banner */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700
              dark:border-red-800 dark:bg-red-900/20 dark:text-red-400"
          >
            <svg className="mt-0.5 h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
            {error}
            <button onClick={() => setError('')} className="ml-auto text-red-500 hover:text-red-700 dark:text-red-400">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Content area */}
        {loading ? (
          <Loader size="lg" />
        ) : tasks.length === 0 ? (
          <EmptyState hasFilters={hasFilters} onClearFilters={handleClearFilters} />
        ) : (
          <>
            {/* Card grid — visible on all screen sizes */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onStatusUpdate={handleStatusUpdate}
                  onDelete={handleDelete}
                />
              ))}
            </div>

            {/* Table view — desktop only (hidden on mobile via TaskTable's own class) */}
            <div className="mt-6">
              <TaskTable
                tasks={tasks}
                onStatusUpdate={handleStatusUpdate}
                onDelete={handleDelete}
              />
            </div>

            {/* Pagination */}
            <Pagination
              currentPage={page}
              totalPages={pages}
              onPageChange={(p) => setPage(p)}
            />
          </>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
