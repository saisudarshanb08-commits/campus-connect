import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Leaf,
  LayoutDashboard,
  PlusCircle,
  Sparkles,
  Search,
  BarChart3,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { isFirebaseConfigured } from '../services/firebase';

export function TopBar({
  activeTab,
  setActiveTab,
  user,
  onLogout,
  pendingClaimsCount,
  smartMatchCount,
  onQuickReport,
  isAdminAccount,
  isStudentPreview,
  onToggleStudentView,
}) {
  const reduceMotion = useReducedMotion();
  const isAdmin = isAdminAccount && !isStudentPreview;

  const tabs = isAdmin
    ? [
        { id: 'dashboard', label: 'Dashboard & Live Feed', icon: LayoutDashboard },
        { id: 'report', label: 'Report Lost / Found', icon: PlusCircle },
        {
          id: 'matches',
          label: 'Smart Matches',
          icon: Sparkles,
          badge: smartMatchCount > 0 ? smartMatchCount : null,
        },
        { id: 'explorer', label: 'Search & Filter', icon: Search },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
        {
          id: 'admin',
          label: 'Admin Verification Panel',
          icon: ShieldCheck,
          badge: pendingClaimsCount > 0 ? pendingClaimsCount : null,
        },
      ]
    : [
        { id: 'explorer', label: 'Browse & Search', icon: Search },
        { id: 'report', label: 'Report Lost / Found', icon: PlusCircle },
        {
          id: 'activity',
          label: 'My Activity & Matches',
          icon: Sparkles,
          badge: smartMatchCount > 0 ? smartMatchCount : null,
        },
      ];

  return (
    <header className="workspace-topbar sticky top-0 z-30">
      {/* Primary Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-[#E8F5E9] text-[#4CAF4F] flex items-center justify-center">
            <Leaf className="w-5 h-5" />
          </div>
          <div>
            <span className="text-base font-extrabold text-[#263238] block leading-tight">
              Campus Connect
            </span>
            <span className="text-[11px] text-[#717171]">
              {isFirebaseConfigured ? '● Cloud Firestore' : '● Firebase setup required'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isAdminAccount && (
            <motion.button
              type="button"
              onClick={onToggleStudentView}
              className="px-3 py-2 rounded-md border border-[#A5D6A7] text-xs font-semibold text-[#2E7D32] hover:bg-[#F5F7FA] transition"
              whileHover={reduceMotion ? undefined : { scale: 1.02 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            >
              {isStudentPreview ? 'Back to Admin View' : 'Switch to Student View'}
            </motion.button>
          )}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#F5F7FA] border border-gray-200 text-xs">
            <span className="font-bold text-[#4D4D4D]">{user?.fullName}</span>
            <span className="px-2 py-0.5 rounded bg-[#E8F5E9] text-[#2E7D32] font-semibold text-[11px]">
              {user?.role}
            </span>
          </div>

          <motion.button
            onClick={onQuickReport}
            className="btn-primary px-3.5 py-2 rounded-md text-xs font-semibold shadow-sm"
            whileHover={reduceMotion ? undefined : { scale: 1.02 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
          >
            + Report Item
          </motion.button>

          <button
            onClick={onLogout}
            title="Sign Out"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-[#4D4D4D] transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Sub-Tab Bar */}
      <div className="workspace-tabbar">
        <div className="workspace-tabs max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`workspace-tab inline-flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap transition ${active ? 'is-active' : ''}`}
                whileHover={reduceMotion ? undefined : { scale: 1.02 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                aria-current={active ? 'page' : undefined}
              >
                {active && (
                  <motion.span
                    className="workspace-tab-indicator"
                    layoutId="workspace-tab-indicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {tab.badge !== null && tab.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                      active
                        ? 'bg-[#4CAF4F] text-white'
                        : 'bg-[#E8F5E9] text-[#2E7D32]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
