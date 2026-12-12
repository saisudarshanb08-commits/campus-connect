import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  LockKeyhole,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  ADMIN_NAME,
  completeAdminEmailLink,
  completeStudentProfile,
  isAdminEmailLink,
  refreshEmailVerification,
  requestAdminVerification,
  resendVerificationEmail,
  verifyAdminOtp,
} from '../services/firebase';
import { DEPARTMENTS } from '../constants/campusData';
import { useToast } from './Toast';

function GateShell({ icon: Icon, title, description, children }) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F5F7FA] p-4">
      <section className="w-full max-w-lg rounded-xl border border-gray-100 bg-white p-7 shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F5E9] text-[#4CAF4F]">
          <Icon className="h-6 w-6" />
        </div>
        <h1 className="text-center text-xl font-bold text-[#263238]">{title}</h1>
        <p className="mt-2 text-center text-sm leading-relaxed text-[#717171]">{description}</p>
        <div className="mt-6">{children}</div>
      </section>
    </main>
  );
}

export function VerificationRequired({ user, onVerified }) {
  const { addToast } = useToast();
  const [busy, setBusy] = useState(false);

  const checkVerification = async () => {
    setBusy(true);
    try {
      const profile = await refreshEmailVerification();
      if (!profile.verified) {
        addToast('Your email is not verified yet. Check your inbox for the Firebase link.', 'info');
        return;
      }
      onVerified(profile);
      addToast('Email verified. Welcome to Campus Connect.');
    } catch (error) {
      addToast(error.message || 'Could not refresh email verification status.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setBusy(true);
    try {
      await resendVerificationEmail();
      addToast('A new verification link has been sent to your inbox.');
    } catch (error) {
      addToast(error.message || 'Could not resend the verification link.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <GateShell
      icon={Mail}
      title="Verification Required"
      description={`Verify the email link sent to ${user.email} before accessing reports and claims.`}
    >
      <div className="space-y-3">
        <button
          type="button"
          onClick={checkVerification}
          disabled={busy}
          className="btn-primary flex w-full items-center justify-center gap-2 px-4 py-3 text-sm disabled:opacity-60"
        >
          <CheckCircle2 className="h-4 w-4" />
          {busy ? 'Checking...' : 'I Have Verified My Email — Continue'}
        </button>
        <button
          type="button"
          onClick={resend}
          disabled={busy}
          className="btn-secondary flex w-full items-center justify-center gap-2 px-4 py-3 text-sm disabled:opacity-60"
        >
          <RefreshCw className="h-4 w-4" />
          Resend Verification Link
        </button>
      </div>
    </GateShell>
  );
}

export function StudentProfileRequired({ user, onComplete }) {
  const { addToast } = useToast();
  const [fullName, setFullName] = useState(user.fullName || '');
  const [usn, setUsn] = useState(user.usn || '');
  const [department, setDepartment] = useState(user.department || DEPARTMENTS[0]);
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const profile = await completeStudentProfile({ fullName, usn, department });
      onComplete(profile);
    } catch (error) {
      addToast(error.message || 'Could not save your student profile.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <GateShell
      icon={ShieldCheck}
      title="Complete Your Student Profile"
      description="Add your college ID and department to finish setting up your verified account."
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-xs font-semibold text-[#4D4D4D]">
          Full Name
          <input
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
          />
        </label>
        <label className="block text-xs font-semibold text-[#4D4D4D]">
          College USN / Student ID
          <input
            required
            minLength={4}
            maxLength={20}
            pattern="[A-Za-z0-9][A-Za-z0-9-]{3,19}"
            value={usn}
            onChange={(event) => setUsn(event.target.value)}
            placeholder="e.g. 1BM25AD001"
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
          />
        </label>
        <label className="block text-xs font-semibold text-[#4D4D4D]">
          Department
          <select
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
          >
            {DEPARTMENTS.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <button
          type="submit"
          disabled={busy}
          className="btn-primary flex w-full items-center justify-center gap-2 px-4 py-3 text-sm disabled:opacity-60"
        >
          {busy ? 'Saving...' : 'Complete Profile'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </GateShell>
  );
}

export function AdminVerificationGate({ user, onVerified, onLogout }) {
  const [method, setMethod] = useState(null);
  const [notice, setNotice] = useState('');
  const [expiresAt, setExpiresAt] = useState(null);
  const [resendAfter, setResendAfter] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [digits, setDigits] = useState(Array(6).fill(''));
  const [email, setEmail] = useState(user.email || ADMIN_EMAIL);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inputs = useRef([]);

  const sendChallenge = async () => {
    setBusy(true);
    setError('');
    setDigits(Array(6).fill(''));
    try {
      const challenge = await requestAdminVerification(user.email);
      setMethod(challenge.method);
      setNotice(challenge.fallbackReason || '');
      setExpiresAt(challenge.expiresAt);
      setResendAfter(Date.now() + 30_000);
      if (challenge.method === 'otp') inputs.current[0]?.focus();
    } catch (requestError) {
      setError(requestError.message || 'Could not start admin verification.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!isAdminEmailLink()) sendChallenge();
  }, [user.uid]);

  useEffect(() => {
    if (!isAdminEmailLink()) return;
    completeAdminEmailLink(user.email)
      .then(onVerified)
      .catch((linkError) => setError(linkError.message || 'Could not verify the email link.'));
  }, [user.email]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const remaining = expiresAt ? Math.max(0, Math.ceil((expiresAt - now) / 1000)) : 0;
  const resendWait = Math.max(0, Math.ceil((resendAfter - now) / 1000));
  const otp = digits.join('');

  const verify = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const authorization = await verifyAdminOtp(user.email, otp);
      onVerified(authorization);
    } catch (verifyError) {
      setError(verifyError.message || 'Could not verify this code.');
    } finally {
      setBusy(false);
    }
  };

  const updateDigit = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    setDigits((current) => current.map((item, position) => position === index ? digit : item));
    if (digit && index < 5) inputs.current[index + 1]?.focus();
  };

  return (
    <GateShell
      icon={LockKeyhole}
      title="Admin Verification"
      description={`A second verification step is required for ${ADMIN_NAME} (${ADMIN_EMAIL}).`}
    >
      {method === 'otp' ? (
        <form onSubmit={verify} className="space-y-4">
          <p className="text-center text-sm text-[#4D4D4D]">
            Enter the six-digit code sent to your authorized email.
          </p>
          <div className="flex justify-center gap-2">
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(element) => { inputs.current[index] = element; }}
                aria-label={`Verification digit ${index + 1}`}
                inputMode="numeric"
                autoComplete={index === 0 ? 'one-time-code' : 'off'}
                maxLength={1}
                value={digit}
                onChange={(event) => updateDigit(index, event.target.value)}
                onPaste={(event) => {
                  if (index !== 0) return;
                  const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
                  if (!pasted) return;
                  event.preventDefault();
                  setDigits(Array.from({ length: 6 }, (_, position) => pasted[position] || ''));
                  inputs.current[Math.min(pasted.length, 5)]?.focus();
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Backspace' && !digit && index > 0) inputs.current[index - 1]?.focus();
                }}
                className="h-12 w-11 rounded-md border border-gray-300 text-center text-lg font-bold text-[#263238] focus:border-[#4CAF4F] focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/30"
              />
            ))}
          </div>
          <p className="text-center text-xs text-[#717171]">
            {remaining > 0
              ? `Code expires in ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`
              : 'Code expired. Request a new one.'}
          </p>
          <button
            type="submit"
            disabled={busy || otp.length !== 6 || remaining === 0}
            className="btn-primary flex w-full items-center justify-center gap-2 px-4 py-3 text-sm disabled:opacity-60"
          >
            {busy ? 'Verifying...' : 'Verify and Open Admin Panel'}
          </button>
          <button
            type="button"
            disabled={busy || resendWait > 0}
            onClick={sendChallenge}
            className="flex w-full items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-[#4CAF4F] disabled:text-[#A5D6A7]"
          >
            <RefreshCw className="h-4 w-4" />
            {resendWait ? `Resend OTP in ${resendWait}s` : 'Resend OTP'}
          </button>
        </form>
      ) : method === 'email-link' ? (
        <div className="space-y-4">
          <p className="rounded-md bg-[#F5F7FA] p-3 text-sm leading-relaxed text-[#4D4D4D]">
            {notice || 'EmailJS is not configured. A secure Firebase sign-in link has been sent to the admin inbox. Open it in this browser to complete the second step.'}
          </p>
          <label className="block text-xs font-semibold text-[#4D4D4D]">
            Admin email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm"
            />
          </label>
          {isAdminEmailLink() && (
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const authorization = await completeAdminEmailLink(email);
                  onVerified(authorization);
                } catch (linkError) {
                  setError(linkError.message || 'Could not verify the email link.');
                } finally {
                  setBusy(false);
                }
              }}
              className="btn-primary flex w-full items-center justify-center gap-2 px-4 py-3 text-sm"
            >
              I Opened the Email Link — Continue
            </button>
          )}
          <button
            type="button"
            disabled={busy || resendWait > 0}
            onClick={sendChallenge}
            className="btn-secondary flex w-full items-center justify-center gap-2 px-4 py-3 text-sm disabled:opacity-60"
          >
            <RefreshCw className="h-4 w-4" />
            {resendWait ? `Resend available in ${resendWait}s` : 'Resend Email Link'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-center text-sm text-[#717171]">
            {busy ? 'Sending your verification challenge...' : 'A verification challenge is required before admin access.'}
          </p>
          {!busy && (
            <button
              type="button"
              onClick={sendChallenge}
              className="btn-primary w-full px-4 py-3 text-sm"
            >
              Send Verification Challenge
            </button>
          )}
        </div>
      )}
      {error && <p role="alert" className="mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <button
        type="button"
        onClick={onLogout}
        className="mt-4 flex w-full items-center justify-center gap-2 py-2 text-sm font-semibold text-[#717171] hover:text-[#263238]"
      >
        <LogOut className="h-4 w-4" />
        Sign out
      </button>
    </GateShell>
  );
}
