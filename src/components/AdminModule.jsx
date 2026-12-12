import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Trash2,
  RotateCcw,
  Lock,
  Sparkles,
} from 'lucide-react';
import { deleteReport, resetDemoData, resolveClaim } from '../services/firebase';
import { StatusBadge, TypeBadge } from './StatusBadge';
import { useToast } from './Toast';

export function AdminModule({ reports, claims }) {
  const { addToast } = useToast();
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [busyId, setBusyId] = useState(null);

  const pendingClaims = claims.filter((c) => c.status === 'Pending');
  const resolvedClaims = claims.filter((c) => c.status !== 'Pending');

  const getReport = (id) => reports.find((r) => r.id === id);

  const handleApprove = async (claim) => {
    setBusyId(claim.id);
    try {
      await resolveClaim(claim, 'Approved');
      addToast(`Claim ${claim.id} approved! Linked reports marked as Recovered.`);
    } catch (err) {
      addToast(err.message || 'Failed to approve claim.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (claim) => {
    setBusyId(claim.id);
    try {
      await resolveClaim(claim, 'Rejected', rejectionReason.trim());
      addToast(`Claim ${claim.id} rejected.`, 'info');
      setRejectingId(null);
      setRejectionReason('');
    } catch (err) {
      addToast(err.message || 'Failed to reject claim.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteReport = async (reportId) => {
    try {
      await deleteReport(reportId);
      addToast(`Report ${reportId} deleted.`, 'info');
    } catch (err) {
      addToast(err.message || 'Failed to delete report.', 'error');
    }
  };

  const handleResetDemo = async () => {
    try {
      await resetDemoData();
      addToast('Demo dataset restored to initial state!');
    } catch (err) {
      addToast(err.message || 'Failed to reset demo data.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin Top Action Bar */}
      <div className="rounded-lg bg-[#263238] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-md bg-[#4CAF4F]/20 text-[#4CAF4F]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold">Campus Security Verification Queue</h2>
            <p className="text-xs text-gray-300">
              {pendingClaims.length} pending ownership claim(s) awaiting side-by-side review
            </p>
          </div>
        </div>
        <button
          onClick={handleResetDemo}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition"
        >
          <RotateCcw className="w-4 h-4 text-[#4CAF4F]" />
          Reset Demo Data
        </button>
      </div>

      {/* Pending Claims Queue */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#717171] px-1">
          Pending Claims ({pendingClaims.length})
        </h3>

        {pendingClaims.length === 0 ? (
          <div className="saas-card p-10 text-center">
            <CheckCircle2 className="w-8 h-8 text-[#4CAF4F] mx-auto mb-2" />
            <p className="text-sm font-bold text-[#4D4D4D]">All caught up!</p>
            <p className="text-xs text-[#717171] mt-1">
              No pending ownership claims in the verification queue.
            </p>
          </div>
        ) : (
          pendingClaims.map((claim) => {
            const found = getReport(claim.foundReportId);
            const lost = claim.lostReportId ? getReport(claim.lostReportId) : null;

            return (
              <div key={claim.id} className="saas-card overflow-hidden">
                <div className="px-5 py-3.5 bg-[#F5F7FA] border-b border-gray-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-mono font-bold text-[#717171]">
                      {claim.id}
                    </span>
                    <span className="text-sm font-bold text-[#4D4D4D]">
                      Claimant: {claim.claimantName} ({claim.claimantCollegeId})
                    </span>
                    {claim.claimantVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F5E9] px-2 py-0.5 text-[11px] font-semibold text-[#2E7D32]">
                        <ShieldCheck className="h-3 w-3" />
                        Verified Email
                      </span>
                    )}
                  </div>
                  {claim.matchScore && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] border border-[#A5D6A7] text-xs font-bold">
                      <Sparkles className="w-3.5 h-3.5" />
                      Smart Match: {claim.matchScore}%
                    </span>
                  )}
                </div>

                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-1 gap-2 rounded-md border border-gray-100 bg-white p-3 text-xs text-[#4D4D4D] sm:grid-cols-2">
                    <p><strong>Full Name:</strong> {claim.claimantName}</p>
                    <p><strong>Email:</strong> {claim.claimantEmail}</p>
                    <p><strong>USN / College ID:</strong> {claim.claimantUsn || claim.claimantCollegeId}</p>
                    <p><strong>Department:</strong> {claim.claimantDepartment || 'Not provided'}</p>
                    <p><strong>Lost:</strong> {claim.dateLost || 'Not provided'} at {claim.timeLost || 'Not provided'}</p>
                    <p><strong>Smart Match Score:</strong> {claim.matchScore ?? 'N/A'}%</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-md bg-[#F5F7FA] border border-gray-200">
                      <p className="text-xs font-bold text-rose-700 mb-1">
                        LOST REPORT {lost ? `• ${lost.id}` : '(Not Linked)'}
                      </p>
                      {lost ? (
                        <>
                          <p className="text-sm font-bold text-[#4D4D4D]">{lost.itemName}</p>
                          <p className="text-xs text-[#717171] mt-1">{lost.description}</p>
                          <p className="text-xs text-[#717171] mt-2">
                            {lost.location} • {lost.date} • {lost.colour}
                          </p>
                        </>
                      ) : (
                        <p className="text-xs text-[#717171] italic">
                          Claimant submitted directly against Found item without a prior Lost report.
                        </p>
                      )}
                    </div>

                    <div className="p-4 rounded-md bg-[#E8F5E9]/60 border border-[#A5D6A7]/60">
                      <p className="text-xs font-bold text-[#2E7D32] mb-1">
                        FOUND REPORT • {found?.id || claim.foundReportId}
                      </p>
                      {found ? (
                        <>
                          <p className="text-sm font-bold text-[#4D4D4D]">{found.itemName}</p>
                          <p className="text-xs text-[#717171] mt-1">{found.description}</p>
                          <p className="text-xs text-[#717171] mt-2">
                            {found.location} • {found.date} • {found.colour}
                          </p>
                        </>
                      ) : (
                        <p className="text-xs text-[#717171] italic">Found report removed.</p>
                      )}
                    </div>
                  </div>

                  {/* Private Verification Proof */}
                  <div className="p-4 rounded-md bg-[#E8F5E9] border border-[#A5D6A7]">
                    <p className="text-xs font-bold text-[#2E7D32] flex items-center gap-1.5 mb-1">
                      <Lock className="w-3.5 h-3.5" />
                      Claimant&apos;s Private Verification Proof
                    </p>
                    <p className="text-sm text-[#4D4D4D] leading-relaxed">
                      &ldquo;{claim.verificationProof}&rdquo;
                    </p>
                  </div>

                  {/* Reject Reason Box */}
                  {rejectingId === claim.id && (
                    <div className="p-3.5 rounded-md bg-rose-50 border border-rose-200 space-y-2">
                      <label className="block text-xs font-semibold text-rose-900">
                        Optional Rejection Reason
                      </label>
                      <input
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="e.g. Serial number or sticker details did not match..."
                        className="w-full px-3 py-2 rounded-md border border-rose-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-rose-400"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setRejectingId(null)}
                          className="px-3 py-1.5 rounded-md text-xs font-semibold text-[#717171] hover:bg-white"
                        >
                          Cancel
                        </button>
                        <button
                          disabled={busyId === claim.id}
                          onClick={() => handleReject(claim)}
                          className="px-3 py-1.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                        >
                          Confirm Reject
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                    {rejectingId !== claim.id && (
                      <button
                        disabled={busyId === claim.id}
                        onClick={() => setRejectingId(claim.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject Claim
                      </button>
                    )}
                    <button
                      disabled={busyId === claim.id}
                      onClick={() => handleApprove(claim)}
                      className="btn-primary inline-flex items-center gap-1.5 px-5 py-2 text-xs"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve &amp; Mark Recovered
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Resolved Claims History */}
      {resolvedClaims.length > 0 && (
        <div className="saas-card p-5">
          <h3 className="text-sm font-bold text-[#4D4D4D] mb-3">
            Recently Resolved Claims ({resolvedClaims.length})
          </h3>
          <div className="divide-y divide-gray-100">
            {resolvedClaims.map((c) => (
              <div key={c.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-mono font-bold text-[#717171] mr-2">{c.id}</span>
                  <span className="font-semibold text-[#4D4D4D]">{c.claimantName}</span>
                  <span className="text-[#717171]"> • Found {c.foundReportId}</span>
                  {c.verifiedBy && (
                    <span className="ml-2 text-[#717171]">
                      • Reviewed by {c.verifiedBy}
                    </span>
                  )}
                  {c.verifiedAt && (
                    <span className="ml-2 text-[#717171]">
                      • {c.verifiedAt.toDate?.().toLocaleString?.() || ''}
                    </span>
                  )}
                  {c.rejectionReason && (
                    <span className="text-rose-600 ml-2">({c.rejectionReason})</span>
                  )}
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-bold ${
                    c.status === 'Approved'
                      ? 'bg-[#E8F5E9] text-[#2E7D32]'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {c.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Report Moderation Table */}
      <div className="saas-card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-[#4D4D4D]">
            Manage Campus Reports (Remove Spam / Duplicates)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F7FA] text-[#717171] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-semibold">ID</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Item</th>
                <th className="px-4 py-3 font-semibold">Location</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reports.map((r) => (
                <tr key={r.id} className="hover:bg-[#F5F7FA]/70">
                  <td className="px-4 py-3 font-mono font-bold text-[#717171]">{r.id}</td>
                  <td className="px-4 py-3">
                    <TypeBadge type={r.type} />
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#4D4D4D]">{r.itemName}</td>
                  <td className="px-4 py-3 text-[#717171]">{r.location}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDeleteReport(r.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-rose-600 hover:bg-rose-50 font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
