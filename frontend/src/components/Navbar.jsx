// File: frontend/src/components/Navbar.jsx
// Scroll-aware glass navbar with active route indicator and animated mobile menu.

import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const BoltIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
  </svg>
);
const SunIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="5" />
    <path strokeLinecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
  </svg>
);
const MoonIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
  </svg>
);
const LogoutIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
  </svg>
);
const DashboardIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);
const PlusIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
  </svg>
);
const MenuIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);
const CloseIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// ─── Nav link class helper ────────────────────────────────────────────────────
const navLinkClass = ({ isActive }) =>
  `relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
    isActive
      ? 'bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300'
      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60 hover:text-slate-900 dark:hover:text-white'
  }`;

// ─── Component ────────────────────────────────────────────────────────────────
export default function Navbar() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const mobileRef = useRef(null);

  // Scroll awareness
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  // Close mobile menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (mobileRef.current && !mobileRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      <nav
        className={`
          transition-all duration-300
          ${scrolled
            ? 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl backdrop-saturate-200 shadow-md'
            : 'bg-white/70 dark:bg-slate-900/70 backdrop-blur-lg backdrop-saturate-150 shadow-sm'}
          border-b border-slate-200/60 dark:border-slate-700/50
        `}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* ── Logo ── */}
            <Link to="/" className="flex items-center gap-2.5 group" aria-label="TaskFlow Pro Home">
              <div className="
                flex items-center justify-center w-9 h-9 rounded-xl
                bg-gradient-to-br from-primary-500 to-violet-600
                text-white shadow-glow-sm group-hover:shadow-glow
                transition-all duration-300 group-hover:scale-110 group-hover:rotate-3
              ">
                <BoltIcon />
              </div>
              <span className="hidden sm:block text-lg font-bold gradient-text tracking-tight">
                TaskFlow Pro
              </span>
            </Link>

            {/* ── Desktop Nav ── */}
            <div className="hidden md:flex items-center gap-1">
              <NavLink to="/" end className={navLinkClass}>
                <DashboardIcon /> Dashboard
              </NavLink>
              <NavLink to="/add" className={navLinkClass}>
                <PlusIcon /> New Task
              </NavLink>
            </div>

            {/* ── Right Controls ── */}
            <div className="flex items-center gap-1.5">
              {/* Dark mode toggle */}
              <button
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="
                  p-2 rounded-xl text-slate-500 dark:text-slate-400
                  hover:bg-slate-100 dark:hover:bg-slate-700/60
                  hover:text-primary-600 dark:hover:text-primary-400
                  transition-all duration-200 hover:rotate-12
                "
              >
                {isDark ? <SunIcon /> : <MoonIcon />}
              </button>

              {/* User avatar + name (desktop) */}
              {user && (
                <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-700">
                  <div className="
                    w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white
                    bg-gradient-to-br from-primary-500 to-violet-600
                    shadow-glow-sm ring-2 ring-white dark:ring-slate-900
                    hover:ring-primary-300 transition-all duration-200
                  ">
                    {initials}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 max-w-[120px] truncate leading-tight">
                      {user.name}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 max-w-[120px] truncate leading-tight">
                      {user.email}
                    </span>
                  </div>
                </div>
              )}

              {/* Logout (desktop) */}
              <button
                onClick={handleLogout}
                className="
                  hidden md:flex items-center gap-1.5
                  px-3 py-1.5 rounded-xl text-sm font-medium
                  text-slate-600 dark:text-slate-300
                  hover:bg-red-50 dark:hover:bg-red-900/20
                  hover:text-red-600 dark:hover:text-red-400
                  border border-transparent hover:border-red-200 dark:hover:border-red-800
                  transition-all duration-200
                "
                aria-label="Logout"
              >
                <LogoutIcon /> Logout
              </button>

              {/* Hamburger (mobile) */}
              <button
                className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-all"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              >
                {menuOpen ? <CloseIcon /> : <MenuIcon />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile Menu ── */}
        {menuOpen && (
          <div
            ref={mobileRef}
            className="md:hidden border-t border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl animate-slide-down"
          >
            <div className="px-4 py-3 space-y-1">
              {user && (
                <div className="flex items-center gap-3 py-3 mb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white bg-gradient-to-br from-primary-500 to-violet-600 ring-2 ring-primary-200 dark:ring-primary-900">
                    {initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-white">{user.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                  </div>
                </div>
              )}

              <NavLink to="/" end className={navLinkClass} onClick={() => setMenuOpen(false)}>
                <DashboardIcon /> Dashboard
              </NavLink>
              <NavLink to="/add" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                <PlusIcon /> New Task
              </NavLink>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all mt-2"
              >
                <LogoutIcon /> Sign Out
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
