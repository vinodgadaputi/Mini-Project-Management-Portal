// c:\Users\mjhan\OneDrive\Documents\html anti\mini project\frontend\src\components\StatsBar.jsx
import React from 'react';

// ─── Stat card config ─────────────────────────────────────────────────────────
const CARDS = [
  {
    key: 'total',
    label: 'Total Tasks',
    gradient: 'from-indigo-500 to-primary-600',
    lightBg: 'bg-indigo-50 dark:bg-indigo-900/20',
    border: 'border-indigo-100 dark:border-indigo-800/40',
    iconBg: 'bg-indigo-100 dark:bg-indigo-900/50',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
    Icon: () => (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
  {
    key: 'pending',
    label: 'Pending',
    gradient: 'from-amber-400 to-orange-500',
    lightBg: 'bg-amber-50 dark:bg-amber-900/20',
    border: 'border-amber-100 dark:border-amber-800/40',
    iconBg: 'bg-amber-100 dark:bg-amber-900/50',
    iconColor: 'text-amber-600 dark:text-amber-400',
    Icon: () => (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
      </svg>
    ),
  },
  {
    key: 'inProgress',
    label: 'In Progress',
    gradient: 'from-sky-400 to-cyan-500',
    lightBg: 'bg-sky-50 dark:bg-sky-900/20',
    border: 'border-sky-100 dark:border-sky-800/40',
    iconBg: 'bg-sky-100 dark:bg-sky-900/50',
    iconColor: 'text-sky-600 dark:text-sky-400',
    Icon: () => (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
  },
  {
    key: 'completed',
    label: 'Completed',
    gradient: 'from-emerald-400 to-green-500',
    lightBg: 'bg-emerald-50 dark:bg-emerald-900/20',
    border: 'border-emerald-100 dark:border-emerald-800/40',
    iconBg: 'bg-emerald-100 dark:bg-emerald-900/50',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    Icon: () => (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

// ─── Component ────────────────────────────────────────────────────────────────
/**
 * StatsBar – 4 metric cards displaying task counts.
 *
 * Props:
 *  stats: { total: number, pending: number, inProgress: number, completed: number }
 */
export default function StatsBar({ stats = {} }) {
  const { total = 0, pending = 0, inProgress = 0, completed = 0 } = stats;
  const values = { total, pending, inProgress, completed };

  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 animate-fade-in">
      {CARDS.map(({ key, label, lightBg, border, iconBg, iconColor, gradient, Icon }) => {
        const value = values[key] ?? 0;
        return (
          <div
            key={key}
            className={`
              relative overflow-hidden rounded-2xl p-5
              ${lightBg} border ${border}
              shadow-sm hover:shadow-md
              transition-all duration-300 hover:-translate-y-0.5
              gradient-border
            `}
          >
            {/* Decorative gradient blob */}
            <div
              className={`absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-10 bg-gradient-to-br ${gradient}`}
            />

            {/* Top row: icon + value */}
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2 rounded-xl ${iconBg}`}>
                <span className={iconColor}>
                  <Icon />
                </span>
              </div>
              <span
                className={`
                  text-3xl font-extrabold tracking-tight
                  bg-gradient-to-br ${gradient} bg-clip-text text-transparent
                `}
              >
                {value}
              </span>
            </div>

            {/* Label */}
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {label}
            </p>

            {/* Animated bottom accent */}
            <div
              className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r ${gradient} transition-all duration-500`}
              style={{ width: total > 0 ? `${Math.round((value / Math.max(total, 1)) * 100)}%` : '0%' }}
            />
          </div>
        );
      })}
    </div>
  );
}
