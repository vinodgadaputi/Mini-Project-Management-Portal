// File: frontend/src/pages/RegisterPage.jsx
// Premium register page with 5-level password strength meter and animated background.

import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

// ─── Password strength calculation ───────────────────────────────────────────
function getStrength(pwd) {
  let score = 0;
  if (pwd.length >= 8)  score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return score; // 0-5
}

const STRENGTH_CONFIG = [
  { label: '',          color: 'bg-slate-200 dark:bg-slate-700', text: '' },
  { label: 'Very Weak', color: 'bg-red-500',    text: 'text-red-500' },
  { label: 'Weak',      color: 'bg-orange-400',  text: 'text-orange-500' },
  { label: 'Fair',      color: 'bg-yellow-400',  text: 'text-yellow-500' },
  { label: 'Strong',    color: 'bg-emerald-400', text: 'text-emerald-500' },
  { label: 'Very Strong',color:'bg-emerald-500', text: 'text-emerald-600' },
];

// ─── Floating Orb ─────────────────────────────────────────────────────────────
function Orb({ className }) {
  return <div className={`absolute rounded-full blur-3xl opacity-25 pointer-events-none ${className}`} />;
}

// ─── Component ────────────────────────────────────────────────────────────────
const RegisterPage = () => {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [shaking, setShaking] = useState(false);

  const strength = useMemo(() => getStrength(form.password), [form.password]);
  const strengthCfg = STRENGTH_CONFIG[strength];

  // ── Validation ─────────────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters.';
    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address.';
    if (!form.password) e.password = 'Password is required.';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters.';
    if (!form.confirm) e.confirm = 'Please confirm your password.';
    else if (form.confirm !== form.password) e.confirm = 'Passwords do not match.';
    return e;
  };

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      toast.success('Account created! Welcome to TaskFlow Pro 🎉');
      navigate('/', { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(msg);
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const inputCls = (field) => `input-base ${errors[field] ? 'input-error' : ''}`;

  const EyeToggle = ({ show, onToggle }) => (
    <button type="button" onClick={onToggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" aria-label={show ? 'Hide' : 'Show'}>
      {show
        ? <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
        : <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
      }
    </button>
  );

  const FieldError = ({ msg }) => msg ? (
    <p className="mt-1.5 text-xs text-red-500 dark:text-red-400 flex items-center gap-1">
      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
      {msg}
    </p>
  ) : null;

  return (
    <div className="flex min-h-screen">
      {/* ── Left — Animated Branding Panel ── */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center relative overflow-hidden
        bg-gradient-to-br from-violet-700 via-purple-700 to-indigo-800">
        <Orb className="w-72 h-72 bg-violet-400 top-[-15%] right-[-5%] animate-float" />
        <Orb className="w-56 h-56 bg-indigo-400 bottom-[-10%] left-[-8%] animate-float-delayed" />
        <Orb className="w-40 h-40 bg-pink-400 top-[50%] left-[10%] animate-float-slow" />
        <Orb className="w-32 h-32 bg-cyan-400 top-[20%] left-[30%] animate-float-delayed" />

        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.1) 1px,transparent 1px)', backgroundSize: '40px 40px' }}
        />

        <div className="relative z-10 text-center px-12 animate-fade-in-up">
          <div className="mb-8 flex items-center justify-center gap-3">
            <div className="w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-5xl shadow-xl border border-white/30">
              🚀
            </div>
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight mb-3">Get Started Free</h1>
          <p className="text-violet-200 text-lg mb-10 max-w-xs">
            Join thousands of users managing their work smarter.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-xs mx-auto">
            {[
              { value: '10K+', label: 'Users' },
              { value: '99.9%', label: 'Uptime' },
              { value: 'Free', label: 'Forever' },
            ].map(({ value, label }) => (
              <div key={label} className="text-center p-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20">
                <div className="text-xl font-extrabold text-white">{value}</div>
                <div className="text-xs text-violet-300 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right — Form panel ── */}
      <div className="flex flex-1 flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-6 py-10 mesh-bg overflow-y-auto">
        <div className={`w-full max-w-md animate-fade-in-up ${shaking ? 'animate-shake' : ''}`}>

          {/* Mobile logo */}
          <div className="mb-6 flex items-center gap-2 lg:hidden">
            <span className="text-3xl">⚡</span>
            <span className="text-2xl font-extrabold gradient-text">TaskFlow Pro</span>
          </div>

          <div className="mb-7">
            <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Create account</h2>
            <p className="mt-1.5 text-slate-500 dark:text-slate-400">Start managing your tasks today — it's free.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">

            {/* Name */}
            <div>
              <label htmlFor="reg-name" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">Full name</label>
              <input id="reg-name" type="text" autoComplete="name" placeholder="Your name" value={form.name} onChange={set('name')} className={inputCls('name')} />
              <FieldError msg={errors.name} />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="reg-email" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">Email address</label>
              <input id="reg-email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set('email')} className={inputCls('email')} />
              <FieldError msg={errors.email} />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="reg-password" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">Password</label>
              <div className="relative">
                <input id="reg-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} className={`${inputCls('password')} pr-11`} />
                <EyeToggle show={showPassword} onToggle={() => setShowPassword((v) => !v)} />
              </div>
              {/* Strength meter */}
              {form.password && (
                <div className="mt-2.5">
                  <div className="flex gap-1 mb-1.5">
                    {[1,2,3,4,5].map((i) => (
                      <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= strength ? strengthCfg.color : 'bg-slate-200 dark:bg-slate-700'}`} />
                    ))}
                  </div>
                  <p className={`text-xs font-semibold ${strengthCfg.text}`}>{strengthCfg.label}</p>
                </div>
              )}
              <FieldError msg={errors.password} />
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="reg-confirm" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">Confirm password</label>
              <div className="relative">
                <input id="reg-confirm" type={showConfirm ? 'text' : 'password'} autoComplete="new-password" placeholder="Re-enter password" value={form.confirm} onChange={set('confirm')} className={`${inputCls('confirm')} pr-11`} />
                <EyeToggle show={showConfirm} onToggle={() => setShowConfirm((v) => !v)} />
              </div>
              <FieldError msg={errors.confirm} />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              id="register-submit-btn"
              className="btn-primary w-full py-3 text-base shadow-glow mt-2"
            >
              {loading
                ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Creating account…</>
                : 'Create Account'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200 dark:border-slate-700" /></div>
            <div className="relative flex justify-center"><span className="bg-slate-50 dark:bg-slate-950 px-3 text-xs text-slate-400">Already have an account?</span></div>
          </div>

          <Link to="/login" className="btn-secondary w-full justify-center text-base">
            Sign In Instead
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
