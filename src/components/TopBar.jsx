import React from 'react';
import { Menu, ShieldAlert, Sparkles } from 'lucide-react';

const TAB_TITLES = {
  dashboard: {
    title: 'Dashboard & Live Feed',
    subtitle: 'Real-time overview of lost, found, and recovered campus items',
  },
  report: {
    title: 'Report Lost or Found Item',
    subtitle: 'Submit a new report — smart matching runs automatically',
  },
  explorer: {
    title: 'Search & Multi-Filter Explorer',
    subtitle: 'Browse and filter all campus lost & found reports',
  },
  matches: {
    title: 'Smart Matching Engine',
    subtitle: 'AI-scored pairs across name, category, colour, location, and date',
  },
  admin: {
    title: 'Admin Verification Console',
    subtitle: 'Review ownership claims, verify private proof, and manage reports',
  },
  analytics: {
    title: 'Campus Analytics & Insights',
    subtitle: 'Category trends, campus hotspots, and recovery performance',
  },
};

export function TopBar({ activeTab, user, onOpenMobileMenu, onQuickReport }) {
  const info = TAB_TITLES[activeTab] || TAB_TITLES.dashboard;
  const isAdmin = user?.role === 'Admin';

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
              {info.title}
            </h1>
            {isAdmin && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                <ShieldAlert className="w-3 h-3" />
                Admin View
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 truncate hidden sm:block">{info.subtitle}</p>
        </div>
      </div>

      <button
        onClick={onQuickReport}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition shrink-0"
      >
        <Sparkles className="w-4 h-4" />
        <span>+ Report Item</span>
      </button>
    </header>
  );
}
