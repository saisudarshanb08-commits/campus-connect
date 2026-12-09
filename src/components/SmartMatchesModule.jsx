import React, { useMemo, useState } from 'react';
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
  targetReportId,
  onClearTargetReport,
  onClaimMatch,
}) {
  const [showLowSimilarity, setShowLowSimilarity] = useState(false);

  const matches = useMemo(
    () =>
      computeAllMatches(reports, {
        includeLow: showLowSimilarity,
        targetReportId,
      }),
    [reports, showLowSimilarity, targetReportId]
  );

  return (
    <div className="space-y-5">
      {/* Controls & Scoring Legend */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
            80–100%: Strong Potential Match
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-semibold">
            60–79%: Possible Match
          </span>
          {targetReportId && (
            <button
              onClick={onClearTargetReport}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold hover:bg-indigo-100"
            >
              <Filter className="w-3 h-3" />
              Filtered: {targetReportId} ×
            </button>
          )}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showLowSimilarity}
            onChange={(e) => setShowLowSimilarity(e.target.checked)}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Show low-similarity reports (&lt; 60%)
        </label>
      </div>

      {/* Match Cards */}
      {matches.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Sparkles className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-700">No smart matches found</p>
          <p className="text-xs text-slate-500 mt-1">
            {showLowSimilarity
              ? 'There are currently no active Lost & Found pairs to compare.'
              : 'Enable "Show low-similarity reports" to inspect pairs scoring below 60%.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {matches.map((m) => {
            const isStrong = m.score >= 80;
            const isPossible = m.score >= 60 && m.score < 80;
            const tierBadge = isStrong
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : isPossible
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-slate-100 text-slate-600 border-slate-200';
            const barColor = isStrong
              ? 'bg-emerald-500'
              : isPossible
                ? 'bg-amber-500'
                : 'bg-slate-400';

            const b = m.breakdown;

            return (
              <div
                key={m.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition space-y-4"
              >
                {/* Header & Score Progress Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${tierBadge}`}
                    >
                      {m.tier}
                    </span>
                    <span className="text-sm font-extrabold text-slate-900">
                      {m.score}% Match Score
                    </span>
                  </div>

                  <button
                    onClick={() => onClaimMatch(m.foundReport, m.lostReport, m.score)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Claim Ownership
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${m.score}%` }}
                  />
                </div>

                {/* Breakdown Badges */}
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700">
                    Name {b.namePercent}% ({b.namePoints}/30)
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium ${
                      b.categoryMatch
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    Category {b.categoryMatch ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium ${
                      b.colourMatch
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    Colour {b.colourMatch ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium ${
                      b.locationMatch
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    Location {b.locationMatch ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700">
                    Date {b.dayDiff !== null ? `±${b.dayDiff}d` : 'N/A'} (+{b.datePoints}/10)
                  </span>
                </div>

                {/* Side-by-Side Pair Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-rose-50/40 border border-rose-100">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-rose-700">
                        LOST • {m.lostReport.id}
                      </span>
                      <span className="text-slate-500">by {m.lostReport.reportedBy}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">{m.lostReport.itemName}</p>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {m.lostReport.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {m.lostReport.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {m.lostReport.date}
                      </span>
                      <ColourSwatch colourName={m.lostReport.colour} />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-teal-50/40 border border-teal-100">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-teal-700">
                        FOUND • {m.foundReport.id}
                      </span>
                      <span className="text-slate-500">by {m.foundReport.reportedBy}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">{m.foundReport.itemName}</p>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {m.foundReport.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {m.foundReport.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {m.foundReport.date}
                      </span>
                      <ColourSwatch colourName={m.foundReport.colour} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
