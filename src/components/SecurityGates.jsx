import React, { useState } from 'react';
import { LockKeyhole, LogOut, RefreshCw } from 'lucide-react';
import { ADMIN_EMAIL, ADMIN_NAME, requestAdminVerification } from '../services/firebase';

function GateShell({ icon: Icon, title, description, children }) {
  return (
    <main className="dark-app min-h-screen flex items-center justify-center p-4">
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

export function AdminVerificationGate({ user, onLogout, onStudentPreview }) {
  const [linkSent, setLinkSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const sendLink = async () => {
    setBusy(true);
    setError('');
    try {
      await requestAdminVerification(user.email);
      setLinkSent(true);
    } catch (requestError) {
      setError(requestError.message || 'Could not send the Firebase sign-in link.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <GateShell
      icon={LockKeyhole}
      title="Admin Verification"
      description={`Verify your email link to continue as ${ADMIN_NAME} (${ADMIN_EMAIL}).`}
    >
      <div className="space-y-4">
        <p className="rounded-md bg-[#F5F7FA] p-3 text-sm leading-relaxed text-[#4D4D4D]">
          {linkSent
            ? `A Firebase sign-in link was sent to ${ADMIN_EMAIL}. Tap "Send Verification Link", then copy the link from Gmail and paste it into this same browser tab (or tap "Open in Chrome" from Gmail's menu).`
            : `Tap "Send Verification Link", then copy the link from Gmail and paste it into this same browser tab (or tap "Open in Chrome" from Gmail's menu).`}
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={sendLink}
          className="btn-primary flex w-full items-center justify-center gap-2 px-4 py-3 text-sm disabled:opacity-60"
        >
          <RefreshCw className="h-4 w-4" />
          {busy ? 'Sending...' : 'Send Verification Link'}
        </button>
        <button
          type="button"
          onClick={onStudentPreview}
          className="btn-secondary w-full px-4 py-3 text-sm"
        >
          Switch to Student View
        </button>
      </div>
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
