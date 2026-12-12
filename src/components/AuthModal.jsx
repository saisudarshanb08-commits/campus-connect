import React, { useState } from 'react';
import {
  X,
  Leaf,
  ArrowRight,
  Database,
  Chrome,
} from 'lucide-react';
import { DEPARTMENTS } from '../constants/campusData';
import { isFirebaseConfigured, loginUser, loginWithGoogle, registerUser } from '../services/firebase';
import { useToast } from './Toast';

export function AuthModal({ isOpen, onClose, onSuccess }) {
  const { addToast } = useToast();
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    collegeId: '',
    email: '',
    password: '',
    department: DEPARTMENTS[0],
    role: 'Student',
  });

  if (!isOpen) return null;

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
      onSuccess?.();
      onClose();
    } catch (err) {
      addToast(err.message || 'Authentication failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      addToast('Signed in with Google.');
      onSuccess?.();
      onClose();
    } catch (err) {
      addToast(err.message || 'Google sign-in failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18191F]/50 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#F5F7FA] border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md bg-[#E8F5E9] text-[#4CAF4F] flex items-center justify-center">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#4D4D4D]">Campus Connect Portal</h2>
              <p className="text-xs text-[#717171] flex items-center gap-1">
                <Database className="w-3 h-3 text-[#4CAF4F]" />
                {isFirebaseConfigured ? 'Firebase Cloud Mode' : 'Firebase setup required'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-[#717171] hover:text-[#4D4D4D] hover:bg-gray-200/60"
            aria-label="Close sign in modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Mode Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`pb-2.5 px-4 text-sm font-semibold border-b-2 transition ${
                mode === 'login'
                  ? 'border-[#4CAF4F] text-[#4CAF4F]'
                  : 'border-transparent text-[#717171] hover:text-[#4D4D4D]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`pb-2.5 px-4 text-sm font-semibold border-b-2 transition ${
                mode === 'register'
                  ? 'border-[#4CAF4F] text-[#4CAF4F]'
                  : 'border-transparent text-[#717171] hover:text-[#4D4D4D]'
              }`}
            >
              Create Account
            </button>
          </div>

          {!isFirebaseConfigured && (
            <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              Firebase is not configured. Add the Firebase web app settings to your local .env
              file before signing in.
            </p>
          )}

          <button
            type="button"
            disabled={loading || !isFirebaseConfigured}
            onClick={handleGoogleSignIn}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#4D4D4D] hover:bg-[#F5F7FA] disabled:opacity-50"
          >
            <Chrome className="h-4 w-4 text-[#4CAF4F]" />
            Continue with Google
          </button>

          <div className="flex items-center gap-3 text-[11px] text-[#717171]">
            <span className="h-px flex-1 bg-gray-200" />
            or use email and password
            <span className="h-px flex-1 bg-gray-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4D4D4D] mb-1">
                    Full Name
                  </label>
                  <input
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Aarav Sharma"
                    className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4D4D4D] mb-1">
                    College ID
                  </label>
                  <input
                    name="collegeId"
                    value={form.collegeId}
                    onChange={handleChange}
                    required
                    pattern="[A-Za-z0-9][A-Za-z0-9-]{3,19}"
                    placeholder="e.g. 1BM25AD001"
                    className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#4D4D4D] mb-1">
                College Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="name@campus.edu"
                className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4D4D4D] mb-1">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={mode === 'register' ? 8 : undefined}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
              />
              {mode === 'register' && (
                <p className="mt-1 text-[11px] text-[#717171]">
                  Use at least 8 characters with uppercase, lowercase, and number characters.
                </p>
              )}
            </div>

            {mode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4D4D4D] mb-1">
                    Department
                  </label>
                  <select
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4D4D4D] mb-1">
                    Role
                  </label>
                  <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
                  >
                    <option value="Student">Student</option>
                    <option value="Faculty">Faculty</option>
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !isFirebaseConfigured}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#4CAF4F] hover:bg-[#388E3C] text-white text-sm font-semibold shadow-sm transition disabled:opacity-60"
            >
              {loading
                ? 'Authenticating...'
                : mode === 'login'
                  ? 'Sign In & Launch App'
                  : 'Create Account & Enter'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
