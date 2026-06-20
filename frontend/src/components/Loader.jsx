// c:\Users\mjhan\OneDrive\Documents\html anti\mini project\frontend\src\components\Loader.jsx
import React from 'react';

/**
 * Loader – spinning gradient ring.
 *
 * Props:
 *  size    : 'sm' | 'md' | 'lg'  (default 'md')
 *  overlay : boolean              – renders with semi-transparent backdrop
 *  label   : string               – optional accessible label
 */
const SIZE_MAP = {
  sm: 'w-6 h-6 border-2',
  md: 'w-10 h-10 border-[3px]',
  lg: 'w-16 h-16 border-4',
};

export default function Loader({ size = 'md', overlay = false, label = 'Loading…' }) {
  const ring = (
    <div className="flex flex-col items-center justify-center gap-3" role="status" aria-label={label}>
      <div
        className={`
          ${SIZE_MAP[size]}
          rounded-full
          border-transparent
          border-t-primary-500 border-r-primary-400
          animate-spin
          bg-transparent
        `}
        style={{
          background: 'transparent',
          borderTopColor: '#6366f1',
          borderRightColor: '#818cf8',
          borderBottomColor: 'transparent',
          borderLeftColor: 'transparent',
        }}
      />
      {size === 'lg' && (
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">
          {label}
        </p>
      )}
      <span className="sr-only">{label}</span>
    </div>
  );

  if (overlay) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 dark:bg-slate-900/70 backdrop-blur-sm">
        {ring}
      </div>
    );
  }

  return ring;
}
