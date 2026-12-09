import React from 'react';
import {
  AlertTriangle,
  PackageCheck,
  Sparkles,
  CheckCircle2,
  MapPin,
  Calendar,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { ColourSwatch, StatusBadge, TypeBadge } from './StatusBadge';

export function DashboardModule({
  reports,
  matches,
  onNavigate,
  onViewMatchesForReport,
  onClaimReport,
}) {
  const totalLost = reports.filter((r) => r.type === 'Lost').length;
  const totalFound = reports.filter((r) => r.type === 'Found').length;
  const activeMatches = matches.length;
  const recoveredCount = reports.filter((r) => r.status === 'Recovered').length;

  const kpis = [
    {
      label: 'Total Lost Reports',
      value: totalLost,
      icon: AlertTriangle,
      iconBg: 'bg-rose-50 text-rose-600',
      sub: `${reports.filter((r) => r.type === 'Lost' && r.status !== 'Recovered').length} active`,
    },
    {
      label: 'Total Found Reports',
      value: totalFound,
      icon: PackageCheck,
      iconBg: 'bg-indigo-50 text-indigo-600',
      sub: `${reports.filter((r) => r.type === 'Found' && r.status !== 'Recovered').length} awaiting owner`,
    },
    {
      label: 'Active Smart Matches',
      value: activeMatches,
      icon: Sparkles,
      iconBg: 'bg-amber-50 text-amber-600',
      sub: `${matches.filter((m) => m.score >= 80).length} strong (80%+)`,
    },
    {
      label: 'Items Recovered',
      value: recoveredCount,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600',
      sub: 'Verified & returned',
    },
  ];

  const recentFeed = [...reports]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 8);

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {kpi.label}
                </span>
                <div className={`p-2.5 rounded-xl ${kpi.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-slate-900 mt-3">{kpi.value}</p>
              <p className="text-xs text-slate-500 mt-1">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Top Smart Matches Highlight Banner */}
      {matches.length > 0 && (
        <div className="bg-gradient-to-r from-indigo-600 to-emerald-600 rounded-2xl p-5 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-white/15 shrink-0">
              <Sparkles className="w-6 h-6 text-emerald-200" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                {matches.length} Smart Match{matches.length > 1 ? 'es' : ''} Detected Across Campus
              </h2>
              <p className="text-xs text-indigo-100 mt-0.5">
                Top match: <strong>{matches[0].lostReport.itemName}</strong> ↔{' '}
                <strong>{matches[0].foundReport.itemName}</strong> ({matches[0].score}% score)
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('matches')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-indigo-700 text-xs font-bold hover:bg-indigo-50 transition shrink-0 self-start sm:self-center"
          >
            Review Smart Matches
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Recent Activity Feed */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Lost &amp; Found Feed</h2>
            <p className="text-xs text-slate-500">Latest reports submitted across campus blocks</p>
          </div>
          <button
            onClick={() => onNavigate('explorer')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {recentFeed.map((item) => (
            <div
              key={item.id}
              className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.itemName}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0">
                    {item.id}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-400">{item.id}</span>
                    <TypeBadge type={item.type} />
                    <StatusBadge status={item.status} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-1 truncate">
                    {item.itemName}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {item.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {item.date}
                    </span>
                    <ColourSwatch colourName={item.colour} />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {item.status !== 'Recovered' && (
                  <button
                    onClick={() => onViewMatchesForReport(item.id)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                  >
                    View Matches
                  </button>
                )}
                {item.type === 'Found' &&
                  (item.status === 'Open' || item.status === 'Potential Match') && (
                    <button
                      onClick={() => onClaimReport(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Claim
                    </button>
                  )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
