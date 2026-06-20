// File: frontend/src/components/SkeletonCard.jsx
// Animated shimmer skeleton placeholder for task cards while loading.

import React from 'react';

/**
 * SkeletonCard — a single shimmer placeholder card matching TaskCard dimensions.
 */
function SkeletonCard() {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 p-5 flex flex-col h-full overflow-hidden">
      {/* Top row: status badge + date */}
      <div className="flex items-center justify-between mb-4">
        <div className="skeleton h-6 w-24 rounded-full" />
        <div className="skeleton h-4 w-20 rounded-lg" />
      </div>

      {/* Title */}
      <div className="skeleton h-5 w-full rounded-lg mb-2" />
      <div className="skeleton h-5 w-3/4 rounded-lg mb-4" />

      {/* Description lines */}
      <div className="skeleton h-4 w-full rounded-lg mb-2 flex-1" />
      <div className="skeleton h-4 w-full rounded-lg mb-2" />
      <div className="skeleton h-4 w-2/3 rounded-lg mb-4" />

      {/* Divider */}
      <div className="my-2 h-px bg-slate-100 dark:bg-slate-700/60" />

      {/* Action buttons */}
      <div className="flex items-center gap-2 mt-2">
        <div className="skeleton h-8 flex-1 rounded-xl" />
        <div className="skeleton h-8 w-10 rounded-xl" />
      </div>
    </div>
  );
}

/**
 * SkeletonGrid — renders N skeleton cards in a responsive grid.
 * @param {Object} props
 * @param {number} [props.count=6]
 */
export default function SkeletonGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 animate-fade-in">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
