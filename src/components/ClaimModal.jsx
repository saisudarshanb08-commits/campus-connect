import React, { useState } from 'react';
import { X, ShieldCheck, Lock } from 'lucide-react';
import { createClaim } from '../services/firebase';
import { useToast } from './Toast';

export function ClaimModal({ isOpen, onClose, foundReport, lostReport, matchScore, user, userLostReports }) {
  const { addToast } = useToast();
  const [selectedLostId, setSelectedLostId] = useState(lostReport?.id || '');
  const [proof, setProof] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !foundReport) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (proof.trim().length < 10) {
      addToast('Please provide detailed private verification proof (at least 10 characters).', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await createClaim({
        foundReportId: foundReport.id,
        lostReportId: selectedLostId || null,
        matchScore: matchScore ?? null,
        claimantName: user.fullName,
        claimantCollegeId: user.collegeId,
        claimantEmail: user.email,
        verificationProof: proof.trim(),
      });
      addToast(`Ownership claim submitted for ${foundReport.id}! Admin will review shortly.`);
      setProof('');
      onClose();
    } catch (err) {
      addToast(err.message || 'Failed to submit claim.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-100 text-indigo-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Claim Ownership</h2>
              <p className="text-xs text-slate-500">
                Found Item {foundReport.id} • {foundReport.itemName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <p className="text-xs text-indigo-900 leading-relaxed">
              Your verification proof is <strong>private</strong> and only visible to Campus
              Security Admins during side-by-side verification.
            </p>
          </div>

          {!lostReport && userLostReports?.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Link to Your Lost Report (Optional)
              </label>
              <select
                value={selectedLostId}
                onChange={(e) => setSelectedLostId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">-- No linked lost report --</option>
                {userLostReports.map((lr) => (
                  <option key={lr.id} value={lr.id}>
                    {lr.id}: {lr.itemName} ({lr.location})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Private Verification Proof *
            </label>
            <textarea
              rows={4}
              required
              value={proof}
              onChange={(e) => setProof(e.target.value)}
              placeholder="Describe hidden or unique identifying details not shown publicly (e.g., lockscreen wallpaper, engraved initials, sticker inside pouch, card contents, scratch marks)..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Claim for Verification'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
