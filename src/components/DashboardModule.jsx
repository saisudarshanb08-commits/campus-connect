import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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
  const reduceMotion = useReducedMotion();
  const totalLost = reports.filter((r) => r.type === 'Lost').length;
  const totalFound = reports.filter((r) => r.type === 'Found').length;
  const activeMatches = matches.length;
  const recoveredCount = reports.filter((r) => r.status === 'Recovered').length;

  const kpis = [
    {
      label: 'Total Lost Reports',
      value: totalLost,
      icon: AlertTriangle,
      sub: `${reports.filter((r) => r.type === 'Lost' && r.status !== 'Recovered').length} active`,
    },
    {
      label: 'Total Found Reports',
      value: totalFound,
      icon: PackageCheck,
      sub: `${reports.filter((r) => r.type === 'Found' && r.status !== 'Recovered').length} awaiting owner`,
    },
    {
      label: 'Active Smart Matches',
      value: activeMatches,
      icon: Sparkles,
      sub: `${matches.filter((m) => m.score >= 80).length} strong (80%+)`,
    },
    {
      label: 'Items Recovered',
      value: recoveredCount,
      icon: CheckCircle2,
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
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              className="saas-card p-5 hover:shadow-md transition"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={reduceMotion ? undefined : { duration: 0.32, delay: index * 0.06 }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#717171]">
                  {kpi.label}
                </span>
                <div className="p-2.5 rounded-md bg-[#E8F5E9] text-[#4CAF4F]">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#4D4D4D] mt-3">{kpi.value}</p>
              <p className="text-xs text-[#717171] mt-1">{kpi.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Top Smart Matches Highlight Banner */}
      {matches.length > 0 && (
        <div className="rounded-lg bg-white border border-[#A5D6A7] p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="p-2.5 rounded-md bg-[#E8F5E9] text-[#4CAF4F] shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#4D4D4D]">
                {matches.length} Smart Match{matches.length > 1 ? 'es' : ''} Detected Across Campus
              </h2>
              <p className="text-xs text-[#717171] mt-0.5">
                Top match: <strong className="text-[#4D4D4D]">{matches[0].lostReport.itemName}</strong>{' '}
                ↔ <strong className="text-[#4D4D4D]">{matches[0].foundReport.itemName}</strong> (
                <span className="text-[#2E7D32] font-bold">{matches[0].score}% score</span>)
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('matches')}
            className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs shrink-0 self-start sm:self-center"
          >
            Review Smart Matches
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Recent Activity Feed */}
      <div className="saas-card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#4D4D4D]">Recent Lost &amp; Found Feed</h2>
            <p className="text-xs text-[#717171]">Latest reports submitted across campus blocks</p>
          </div>
          <button
            onClick={() => onNavigate('explorer')}
            className="text-xs font-semibold text-[#4CAF4F] hover:text-[#388E3C] inline-flex items-center gap-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {recentFeed.map((item, index) => (
            <motion.div
              key={item.id}
              className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F5F7FA]/70 transition"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={reduceMotion ? undefined : { duration: 0.32, delay: Math.min(index * 0.04, 0.24) }}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.itemName}
                    className="w-12 h-12 rounded-md object-cover border border-gray-200 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-md bg-[#E8F5E9] border border-[#A5D6A7]/40 flex items-center justify-center text-xs font-bold text-[#2E7D32] shrink-0">
                    {item.id}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#717171]">{item.id}</span>
                    <TypeBadge type={item.type} />
                    <StatusBadge status={item.status} />
                  </div>
                  <h3 className="text-sm font-bold text-[#4D4D4D] mt-1 truncate">
                    {item.itemName}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-[#717171]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#4CAF4F]" />
                      {item.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#4CAF4F]" />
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
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    View Matches
                  </button>
                )}
                {item.type === 'Found' &&
                  (item.status === 'Open' || item.status === 'Potential Match') && (
                    <button
                      onClick={() => onClaimReport(item)}
                      className="btn-primary inline-flex items-center gap-1 px-3 py-1.5 text-xs"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Claim
                    </button>
                  )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
