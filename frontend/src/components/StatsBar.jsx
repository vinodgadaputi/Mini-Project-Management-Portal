// File: frontend/src/components/StatsBar.jsx
// 4 animated stat cards with count-up numbers and SVG progress rings.

import React, { useEffect, useRef, useState } from 'react';

// ─── Animated counter hook ────────────────────────────────────────────────────
function useCountUp(target, duration = 800) {
  const [value, setValue] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    if (target === 0) { setValue(0); return; }
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return value;
}

// ─── SVG Progress Ring ────────────────────────────────────────────────────────
function ProgressRing({ percentage, color, size = 56, strokeWidth = 5 }) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const [offset, setOffset] = useState(circumference);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setOffset(circumference - (percentage / 100) * circumference);
    }, 100);
    return () => clearTimeout(timeout);
  }, [percentage, circumference]);

  return (
    <svg width={size} height={size} className="progress-ring -rotate-90">
      {/* Track */}
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke="currentColor"
        strokeWidth={strokeWidth}
        className="text-slate-200 dark:text-slate-700"
      />
      {/* Fill */}
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1s ease-out' }}
      />
    </svg>
  );
}

// ─── Card configs ─────────────────────────────────────────────────────────────
const CARDS = [
  {
    key: 'total',
    label: 'Total Tasks',
    color: '#6366f1',
    gradient: 'from-indigo-500 to-primary-600',
    lightBg: 'bg-indigo-50 dark:bg-indigo-950/40',
    border: 'border-indigo-100 dark:border-indigo-800/30',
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
    color: '#f59e0b',
    gradient: 'from-amber-400 to-orange-500',
    lightBg: 'bg-amber-50 dark:bg-amber-950/40',
    border: 'border-amber-100 dark:border-amber-800/30',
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
    color: '#0ea5e9',
    gradient: 'from-sky-400 to-cyan-500',
    lightBg: 'bg-sky-50 dark:bg-sky-950/40',
    border: 'border-sky-100 dark:border-sky-800/30',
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
    color: '#10b981',
    gradient: 'from-emerald-400 to-green-500',
    lightBg: 'bg-emerald-50 dark:bg-emerald-950/40',
    border: 'border-emerald-100 dark:border-emerald-800/30',
    iconBg: 'bg-emerald-100 dark:bg-emerald-900/50',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    Icon: () => (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

// ─── Single stat card ─────────────────────────────────────────────────────────
function StatCard({ config, value, total, index }) {
  const { key, label, color, gradient, lightBg, border, iconBg, iconColor, Icon } = config;
  const displayValue = useCountUp(value);
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
  const ringPercentage = key === 'total' ? (total > 0 ? 100 : 0) : percentage;

  return (
    <div
      className={`
        relative overflow-hidden rounded-2xl p-5
        ${lightBg} border ${border}
        shadow-sm hover:shadow-md
        transition-all duration-300 hover:-translate-y-1 hover:shadow-glow-sm
        animate-fade-in-up gradient-border
      `}
      style={{ animationDelay: `${index * 80}ms`, animationFillMode: 'both' }}
    >
      {/* Decorative gradient blob */}
      <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-10 bg-gradient-to-br ${gradient} blur-xl`} />

      {/* Content */}
      <div className="relative flex items-start justify-between gap-3">
        {/* Left: icon + label + value */}
        <div className="flex-1 min-w-0">
          <div className={`inline-flex p-2 rounded-xl ${iconBg} mb-3`}>
            <span className={iconColor}><Icon /></span>
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{label}</p>
          <span
            className={`text-3xl font-extrabold tracking-tight bg-gradient-to-br ${gradient} bg-clip-text text-transparent`}
          >
            {displayValue}
          </span>
          {key !== 'total' && total > 0 && (
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{percentage}% of total</p>
          )}
        </div>

        {/* Right: progress ring */}
        <div className="flex-shrink-0 mt-1">
          <ProgressRing percentage={ringPercentage} color={color} />
        </div>
      </div>

      {/* Bottom accent bar */}
      <div className="absolute bottom-0 left-0 h-0.5 rounded-full bg-gradient-to-r transition-all duration-1000"
        style={{
          backgroundImage: `linear-gradient(to right, ${color}, transparent)`,
          width: total > 0 ? `${ringPercentage}%` : '0%',
        }}
      />
    </div>
  );
}

// ─── StatsBar ─────────────────────────────────────────────────────────────────
/**
 * StatsBar – 4 animated metric cards with count-up numbers and progress rings.
 * Props: stats: { total, pending, inProgress, completed }
 */
export default function StatsBar({ stats = {} }) {
  const { total = 0, pending = 0, inProgress = 0, completed = 0 } = stats;
  const values = { total, pending, inProgress, completed };

  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      {CARDS.map((config, i) => (
        <StatCard
          key={config.key}
          config={config}
          value={values[config.key] ?? 0}
          total={total}
          index={i}
        />
      ))}
    </div>
  );
}
