import React, { useState } from 'react';
import { X, ShieldCheck, Lock } from 'lucide-react';
import { createClaim } from '../services/firebase';
import { useToast } from './Toast';

export function ClaimModal({
  isOpen,
  onClose,
  foundReport,
  lostReport,
  matchScore,
  user,
  userLostReports,
}) {
  const { addToast } = useToast();
  const [selectedLostId, setSelectedLostId] = useState(lostReport?.id || '');
  const [proof, setProof] = useState('');
  const [claimantUsn, setClaimantUsn] = useState(user?.usn || '');
  const [dateLost, setDateLost] = useState('');
  const [timeLost, setTimeLost] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !foundReport) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (proof.trim().length < 20) {
      addToast(
        'Please provide private identifying proof of at least 20 characters.',
        'error'
      );
      return;
    }
    if (!dateLost || !timeLost) {
      addToast('Enter the date and approximate time the item was lost.', 'error');
      return;
    }
    if (!/^[A-Za-z0-9][A-Za-z0-9-]{3,19}$/.test(claimantUsn.trim())) {
      addToast('Enter a valid College USN / Student ID to claim an item.', 'error');
      return;
    }
    if (foundReport.reporterUid === user.uid) {
      addToast('You cannot claim an item that you reported yourself.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await createClaim({
        foundReportId: foundReport.id,
        lostReportId: selectedLostId || null,
        matchScore: matchScore ?? null,
        claimantName: user.fullName || user.email,
        claimantCollegeId: claimantUsn.trim().toUpperCase(),
        claimantEmail: user.email,
        claimantDepartment: user.department,
        claimantUsn: claimantUsn.trim().toUpperCase(),
        dateLost,
        timeLost,
        verificationProof: proof.trim(),
      });
      addToast(
        `Ownership claim submitted for ${foundReport.id}! Admin will review shortly.`
      );
      setProof('');
      setDateLost('');
      setTimeLost('');
      onClose();
    } catch (err) {
      addToast(err.message || 'Failed to submit claim.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18191F]/50 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 bg-[#F5F7FA] border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-md bg-[#E8F5E9] text-[#4CAF4F]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#4D4D4D]">Claim Ownership</h2>
              <p className="text-xs text-[#717171]">
                Found Item {foundReport.id} • {foundReport.itemName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-[#717171] hover:text-[#4D4D4D] hover:bg-gray-200/60"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3.5 rounded-md bg-[#E8F5E9] border border-[#A5D6A7]/60 flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-[#2E7D32] shrink-0 mt-0.5" />
            <p className="text-xs text-[#2E7D32] leading-relaxed">
              Your verification proof is <strong>private</strong> and only visible to Campus
              Security Admins during side-by-side verification.
            </p>
          </div>

          {!lostReport && userLostReports?.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-[#4D4D4D] mb-1">
                Link to Your Lost Report (Optional)
              </label>
              <select
                value={selectedLostId}
                onChange={(e) => setSelectedLostId(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs font-semibold text-[#4D4D4D]">
              Date Lost *
              <input
                type="date"
                required
                max={new Date().toISOString().slice(0, 10)}
                value={dateLost}
                onChange={(event) => setDateLost(event.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
              />
            </label>
            <label className="block text-xs font-semibold text-[#4D4D4D]">
              Approximate Time Lost *
              <input
                type="time"
                required
                value={timeLost}
                onChange={(event) => setTimeLost(event.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
              />
            </label>
          </div>
          <label className="block text-xs font-semibold text-[#4D4D4D]">
            College ID / USN *
            <input
              required
              minLength={4}
              maxLength={20}
              pattern="[A-Za-z0-9][A-Za-z0-9-]{3,19}"
              value={claimantUsn}
              onChange={(event) => setClaimantUsn(event.target.value.toUpperCase())}
              placeholder="e.g. 1BM25AD001"
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
            />
          </label>

          <div>
            <label className="block text-xs font-semibold text-[#4D4D4D] mb-1">
              Private Verification Proof *
            </label>
            <textarea
              rows={4}
              required
              minLength={20}
              value={proof}
              onChange={(e) => setProof(e.target.value)}
              placeholder="Describe hidden identifying details not shown publicly (at least 20 characters)..."
              className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md border border-gray-200 text-xs font-semibold text-[#717171] hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || foundReport.reporterUid === user?.uid}
              className="px-5 py-2 rounded-md bg-[#4CAF4F] hover:bg-[#388E3C] text-white text-xs font-semibold shadow-sm transition disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Claim for Verification'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
