import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Sparkles,
  Check,
  X,
  ShieldCheck,
  MapPin,
  Calendar,
  Filter,
} from 'lucide-react';
import { computeAllMatches } from '../services/matchingEngine';
import { ColourSwatch } from './StatusBadge';

export function SmartMatchesModule({
  reports,
  reporterUid,
  targetReportId,
  onClearTargetReport,
  onClaimMatch,
}) {
  const reduceMotion = useReducedMotion();
  const [showLowSimilarity, setShowLowSimilarity] = useState(false);

  const matches = useMemo(() => {
    const allMatches = computeAllMatches(reports, {
        includeLow: showLowSimilarity,
        targetReportId,
      });
    return reporterUid
      ? allMatches.filter(
          (match) =>
            match.lostReport.reporterUid === reporterUid ||
            match.foundReport.reporterUid === reporterUid
        )
      : allMatches;
  }, [reports, reporterUid, showLowSimilarity, targetReportId]);

  return (
    <div className="space-y-5">
      {/* Controls & Scoring Legend */}
      <div className="saas-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] border border-[#A5D6A7] font-semibold">
            80–100%: Strong Potential Match
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
            60–79%: Possible Match
          </span>
          {targetReportId && (
            <button
              onClick={onClearTargetReport}
              className="btn-primary inline-flex items-center gap-1 px-2.5 py-1 text-xs"
            >
              <Filter className="w-3 h-3" />
              Filtered: {targetReportId} ×
            </button>
          )}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4D4D4D] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showLowSimilarity}
            onChange={(e) => setShowLowSimilarity(e.target.checked)}
            className="rounded border-gray-300 text-[#4CAF4F] focus:ring-[#4CAF4F]"
          />
          Show low-similarity reports (&lt; 60%)
        </label>
      </div>

      {/* Match Cards */}
      {matches.length === 0 ? (
        <div className="saas-card p-12 text-center">
          <Sparkles className="w-8 h-8 text-[#A5D6A7] mx-auto mb-2" />
          <p className="text-sm font-bold text-[#4D4D4D]">No smart matches found</p>
          <p className="text-xs text-[#717171] mt-1">
            {showLowSimilarity
              ? 'There are currently no active Lost & Found pairs to compare.'
              : 'Enable "Show low-similarity reports" to inspect pairs scoring below 60%.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {matches.map((m, index) => {
            const isStrong = m.score >= 80;
            const isPossible = m.score >= 60 && m.score < 80;
            const tierBadge = isStrong
              ? 'bg-[#E8F5E9] text-[#2E7D32] border-[#A5D6A7]'
              : isPossible
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-gray-100 text-[#717171] border-gray-200';
            const barColor = isStrong
              ? 'bg-[#4CAF4F]'
              : isPossible
                ? 'bg-amber-500'
                : 'bg-gray-400';

            const b = m.breakdown;

            return (
              <motion.div
                key={m.id}
                className="saas-card p-5 hover:shadow-md transition space-y-4"
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={reduceMotion ? undefined : { duration: 0.32, delay: Math.min(index * 0.05, 0.3) }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${tierBadge}`}
                    >
                      {m.tier}
                    </span>
                    <span className="text-sm font-extrabold text-[#4D4D4D]">
                      {m.score}% Match Score
                    </span>
                  </div>

                  <button
                    onClick={() => onClaimMatch(m.foundReport, m.lostReport, m.score)}
                    className="btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Claim Ownership
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2.5 bg-[#E8F5E9] rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    initial={reduceMotion ? false : { width: 0 }}
                    whileInView={reduceMotion ? undefined : { width: `${m.score}%` }}
                    viewport={{ once: true }}
                    transition={reduceMotion ? undefined : { duration: 0.75, delay: 0.15 }}
                  />
                </div>

                {/* Breakdown Badges */}
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F5F7FA] border border-gray-200 text-xs font-medium text-[#4D4D4D]">
                    Name {b.namePercent}% ({b.namePoints}/30)
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-medium ${
                      b.categoryMatch
                        ? 'bg-[#E8F5E9] border-[#A5D6A7] text-[#2E7D32]'
                        : 'bg-[#F5F7FA] border-gray-200 text-[#717171]'
                    }`}
                  >
                    Category {b.categoryMatch ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-medium ${
                      b.colourMatch
                        ? 'bg-[#E8F5E9] border-[#A5D6A7] text-[#2E7D32]'
                        : 'bg-[#F5F7FA] border-gray-200 text-[#717171]'
                    }`}
                  >
                    Colour {b.colourMatch ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-medium ${
                      b.locationMatch
                        ? 'bg-[#E8F5E9] border-[#A5D6A7] text-[#2E7D32]'
                        : 'bg-[#F5F7FA] border-gray-200 text-[#717171]'
                    }`}
                  >
                    Location {b.locationMatch ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F5F7FA] border border-gray-200 text-xs font-medium text-[#4D4D4D]">
                    Date {b.dayDiff !== null ? `±${b.dayDiff}d` : 'N/A'} (+{b.datePoints}/10)
                  </span>
                </div>

                {/* Side-by-Side Pair Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-md bg-[#F5F7FA] border border-gray-200">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-rose-700">
                        LOST • {m.lostReport.id}
                      </span>
                      <span className="text-[#717171]">by {m.lostReport.reportedBy}</span>
                    </div>
                    <p className="text-sm font-bold text-[#4D4D4D]">{m.lostReport.itemName}</p>
                    <p className="text-xs text-[#717171] mt-1 line-clamp-2">
                      {m.lostReport.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-[#717171]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#4CAF4F]" /> {m.lostReport.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#4CAF4F]" /> {m.lostReport.date}
                      </span>
                      <ColourSwatch colourName={m.lostReport.colour} />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-md bg-[#E8F5E9]/60 border border-[#A5D6A7]/60">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-[#2E7D32]">
                        FOUND • {m.foundReport.id}
                      </span>
                      <span className="text-[#717171]">by {m.foundReport.reportedBy}</span>
                    </div>
                    <p className="text-sm font-bold text-[#4D4D4D]">{m.foundReport.itemName}</p>
                    <p className="text-xs text-[#717171] mt-1 line-clamp-2">
                      {m.foundReport.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-[#717171]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#4CAF4F]" /> {m.foundReport.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#4CAF4F]" /> {m.foundReport.date}
                      </span>
                      <ColourSwatch colourName={m.foundReport.colour} />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
