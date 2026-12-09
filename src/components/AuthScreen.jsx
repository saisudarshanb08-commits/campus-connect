import React, { useState } from 'react';
import {
  ShieldCheck,
  GraduationCap,
  BookOpen,
  UserCheck,
  Sparkles,
  ArrowRight,
  Database,
} from 'lucide-react';
import { DEPARTMENTS } from '../constants/campusData';
import {
  demoLogin,
  isFirebaseConfigured,
  loginUser,
  registerUser,
} from '../services/firebase';
import { useToast } from './Toast';

export function AuthScreen() {
  const { addToast } = useToast();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    collegeId: '',
    email: '',
    password: '',
    department: DEPARTMENTS[0],
    role: 'Student',
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const user = await loginUser({ email: form.email, password: form.password });
        addToast(`Welcome back, ${user.fullName || user.email}!`);
      } else {
        if (!form.fullName.trim() || !form.collegeId.trim()) {
          throw new Error('Please fill in your Full Name and College ID.');
        }
        const user = await registerUser(form);
        addToast(`Account created! Welcome to Campus Connect, ${user.fullName}.`);
      }
    } catch (err) {
      addToast(err.message || 'Authentication failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setLoading(true);
    try {
      const user = await demoLogin(role);
      addToast(`Signed in as ${user.fullName} (${user.role})`);
    } catch (err) {
      addToast(err.message || 'Demo login failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200/20">
        {/* Left Hero Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 text-white p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-medium mb-6">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              Smart Campus Recovery Portal
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight leading-tight">
              Campus Connect
            </h1>
            <p className="text-indigo-100 mt-2 text-sm leading-relaxed">
              Intelligent Lost &amp; Found Management System built for students, faculty, and
              campus security administrators.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-white/10">
                  <Sparkles className="w-4 h-4 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">100-Point Smart Matching</h3>
                  <p className="text-xs text-indigo-200">
                    Fuzzy name matching, colour, category, campus block &amp; date proximity.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-white/10">
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Verified Ownership Claims</h3>
                  <p className="text-xs text-indigo-200">
                    Private verification proof reviewed side-by-side by campus admins.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 flex items-center justify-between text-xs text-indigo-200">
            <span className="inline-flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" />
              {isFirebaseConfigured ? 'Firebase Cloud Mode' : 'LocalStorage Demo Mode'}
            </span>
            <span>v1.0</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          {/* 1-Click Demo Login Bar */}
          <div className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
              1-Click Instant Demo Login
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin('Student')}
                className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 text-xs font-semibold text-slate-700 transition shadow-sm"
              >
                <GraduationCap className="w-4 h-4 text-indigo-600" />
                Login as Student
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin('Faculty')}
                className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 text-xs font-semibold text-slate-700 transition shadow-sm"
              >
                <BookOpen className="w-4 h-4 text-emerald-600" />
                Login as Faculty
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin('Admin')}
                className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white transition shadow-sm"
              >
                <UserCheck className="w-4 h-4 text-amber-400" />
                Login as Admin
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="flex border-b border-slate-200 mb-5">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`pb-2.5 px-4 text-sm font-semibold border-b-2 transition ${
                mode === 'login'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`pb-2.5 px-4 text-sm font-semibold border-b-2 transition ${
                mode === 'register'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Aarav Sharma"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    College ID
                  </label>
                  <input
                    name="collegeId"
                    value={form.collegeId}
                    onChange={handleChange}
                    required
                    placeholder="e.g. 1BM25AD001"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                College Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="name@campus.edu"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {mode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department
                  </label>
                  <select
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Role
                  </label>
                  <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Student">Student</option>
                    <option value="Faculty">Faculty</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition disabled:opacity-60"
            >
              {loading
                ? 'Authenticating...'
                : mode === 'login'
                  ? 'Sign In to Campus Connect'
                  : 'Create Campus Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
