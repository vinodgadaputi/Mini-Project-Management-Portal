// File: frontend/src/pages/DashboardPage.jsx
// Advanced dashboard with hero greeting, productivity bar, skeleton loading,
// card/table view toggle, FAB, and smooth animations.

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getTasks, updateTaskStatus, deleteTask } from '../services/api';

import Navbar    from '../components/Navbar';
import StatsBar  from '../components/StatsBar';
import FilterBar from '../components/FilterBar';
import TaskCard  from '../components/TaskCard';
import TaskTable from '../components/TaskTable';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import SkeletonGrid from '../components/SkeletonCard';

const PAGE_LIMIT = 9;

// ─── FAB ──────────────────────────────────────────────────────────────────────
function FAB() {
  return (
    <Link to="/add" className="fab group" aria-label="Create new task" title="New Task">
      <svg className="w-6 h-6 transition-transform duration-300 group-hover:rotate-90" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
      </svg>
    </Link>
  );
}

// ─── Productivity Bar ─────────────────────────────────────────────────────────
function ProductivityBar({ stats }) {
  const { total, completed, inProgress } = stats;
  if (!total) return null;
  const completionRate = Math.round((completed / total) * 100);
  const inProgressRate = Math.round((inProgress / total) * 100);

  return (
    <div className="card px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4 mb-6 animate-fade-in">
      <div className="flex-1">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Overall Completion
          </p>
          <span className="text-sm font-bold text-primary-600 dark:text-primary-400">
            {completionRate}%
          </span>
        </div>
        {/* Multi-segment progress bar */}
        <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden flex">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-1000 ease-out"
            style={{ width: `${completionRate}%` }}
          />
          <div
            className="h-full bg-gradient-to-r from-blue-400 to-sky-400 transition-all duration-1000 ease-out"
            style={{ width: `${inProgressRate}%` }}
          />
        </div>
        <div className="flex items-center gap-4 mt-2">
          <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            {completed} completed
          </span>
          <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            {inProgress} in progress
          </span>
          <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-500" />
            {stats.pending} pending
          </span>
        </div>
      </div>
      {/* Circular completion badge */}
      <div className="flex-shrink-0 hidden sm:flex flex-col items-center">
        <div className={`
          w-16 h-16 rounded-full flex items-center justify-center font-extrabold text-lg
          ${completionRate === 100
            ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400 ring-2 ring-emerald-300 dark:ring-emerald-700'
            : 'bg-primary-50 text-primary-600 dark:bg-primary-900/40 dark:text-primary-400'}
        `}>
          {completionRate}%
        </div>
        {completionRate === 100 && (
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">Done! 🎉</span>
        )}
      </div>
    </div>
  );
}

// ─── View Toggle ──────────────────────────────────────────────────────────────
function ViewToggle({ view, onToggle }) {
  return (
    <div className="view-toggle" role="group" aria-label="View toggle">
      <button
        onClick={() => onToggle('grid')}
        className={`view-btn ${view === 'grid' ? 'active' : ''}`}
        title="Card view"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
        <span className="hidden sm:inline">Cards</span>
      </button>
      <button
        onClick={() => onToggle('table')}
        className={`view-btn ${view === 'table' ? 'active' : ''}`}
        title="Table view"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M3 14h18M3 6h18M3 18h18" />
        </svg>
        <span className="hidden sm:inline">Table</span>
      </button>
    </div>
  );
}

// ─── DashboardPage ────────────────────────────────────────────────────────────
const DashboardPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [tasks, setTasks]   = useState([]);
  const [stats, setStats]   = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [total, setTotal]   = useState(0);
  const [pages, setPages]   = useState(1);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({ status: '', search: '', sort: 'desc' });
  const [page, setPage]       = useState(1);
  const [view, setView]       = useState(() => localStorage.getItem('taskView') || 'grid');

  const hasFilters = Boolean(filters.status || filters.search);

  const handleViewToggle = (v) => {
    setView(v);
    localStorage.setItem('taskView', v);
  };

  // ── Fetch ───────────────────────────────────────────────────────────────────
  const fetchTasks = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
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
      toast.error(err?.response?.data?.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);
  useEffect(() => { setPage(1); }, [filters]);

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleStatusUpdate = async (taskId, newStatus) => {
    try {
      await updateTaskStatus(taskId, newStatus);
      await fetchTasks(true);
      toast.success(`Task moved to "${newStatus}"`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (taskId) => {
    try {
      await deleteTask(taskId);
      if (tasks.length === 1 && page > 1) setPage((p) => p - 1);
      else await fetchTasks(true);
      toast.success('Task deleted successfully.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete task.');
    }
  };

  const handleClearFilters = () => { setFilters({ status: '', search: '', sort: 'desc' }); setPage(1); };
  const handleFilterChange = (key, val) => setFilters((prev) => ({ ...prev, [key]: val }));

  // ── Greeting ────────────────────────────────────────────────────────────────
  const hour = new Date().getHours();
  const greeting = hour < 12 ? '🌅 Good morning' : hour < 17 ? '☀️ Good afternoon' : '🌙 Good evening';
  const firstName = user?.name?.split(' ')[0] || 'there';

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* ── Hero greeting ── */}
        <div className="mb-8 animate-fade-in-up">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{greeting},</p>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight">
                <span className="gradient-text">{firstName}</span>
              </h1>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                {stats.total > 0
                  ? `You have ${stats.pending} pending and ${stats.inProgress} in-progress task${stats.inProgress !== 1 ? 's' : ''}.`
                  : 'Your workspace is empty. Create your first task to get started!'}
              </p>
            </div>
            {/* Quick add button (desktop) */}
            <Link
              to="/add"
              className="btn-primary hidden sm:inline-flex self-start shadow-glow"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              New Task
            </Link>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="mb-6">
          <StatsBar stats={stats} />
        </div>

        {/* ── Productivity bar ── */}
        <ProductivityBar stats={stats} />

        {/* ── Filter bar + view toggle ── */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
          <div className="flex-1">
            <FilterBar
              filters={filters}
              onFilterChange={handleFilterChange}
              onReset={handleClearFilters}
            />
          </div>
          <ViewToggle view={view} onToggle={handleViewToggle} />
        </div>

        {/* ── Content ── */}
        {loading ? (
          <SkeletonGrid count={PAGE_LIMIT} />
        ) : tasks.length === 0 ? (
          <EmptyState hasFilters={hasFilters} onClearFilters={handleClearFilters} />
        ) : (
          <>
            {/* Result count */}
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{tasks.length}</span> of{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">{total}</span> task{total !== 1 ? 's' : ''}
              {hasFilters && ' (filtered)'}
            </p>

            {/* Card grid */}
            {view === 'grid' ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {tasks.map((task, i) => (
                  <div key={task._id} style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}>
                    <TaskCard
                      task={task}
                      onStatusUpdate={handleStatusUpdate}
                      onDelete={handleDelete}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="animate-fade-in">
                <TaskTable
                  tasks={tasks}
                  onStatusUpdate={handleStatusUpdate}
                  onDelete={handleDelete}
                />
              </div>
            )}

            {/* Pagination */}
            <div className="mt-8">
              <Pagination
                currentPage={page}
                totalPages={pages}
                onPageChange={(p) => setPage(p)}
              />
            </div>
          </>
        )}
      </main>

      {/* ── Floating action button (mobile) ── */}
      <FAB />
    </div>
  );
};

export default DashboardPage;
