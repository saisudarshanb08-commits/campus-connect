import React from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  Search,
  Sparkles,
  ShieldCheck,
  BarChart3,
  LogOut,
  X,
  Compass,
} from 'lucide-react';
import { isFirebaseConfigured } from '../services/firebase';

export function Sidebar({
  activeTab,
  setActiveTab,
  user,
  onLogout,
  pendingClaimsCount,
  smartMatchCount,
  mobileOpen,
  setMobileOpen,
}) {
  const isAdmin = user?.role === 'Admin';

  const navItems = [
    { id: 'dashboard', label: 'Dashboard & Feed', icon: LayoutDashboard },
    { id: 'report', label: 'Report Lost / Found', icon: PlusCircle },
    { id: 'explorer', label: 'Search Explorer', icon: Search },
    {
      id: 'matches',
      label: 'Smart Matches',
      icon: Sparkles,
      badge: smartMatchCount > 0 ? smartMatchCount : null,
      badgeColor: 'bg-emerald-500 text-white',
    },
    ...(isAdmin
      ? [
          {
            id: 'admin',
            label: 'Admin Verification',
            icon: ShieldCheck,
            badge: pendingClaimsCount > 0 ? pendingClaimsCount : null,
            badgeColor: 'bg-amber-500 text-white',
            adminAccent: true,
          },
        ]
      : []),
    { id: 'analytics', label: 'Campus Analytics', icon: BarChart3 },
  ];

  const handleSelect = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 flex flex-col transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${
          isAdmin
            ? 'bg-slate-950 text-slate-100 border-r border-slate-800'
            : 'bg-white text-slate-800 border-r border-slate-200'
        }`}
      >
        {/* Brand Header */}
        <div
          className={`h-16 px-5 flex items-center justify-between border-b ${
            isAdmin ? 'border-slate-800' : 'border-slate-100'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                isAdmin ? 'bg-amber-500 text-slate-950' : 'bg-indigo-600 text-white'
              }`}
            >
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight">Campus Connect</p>
              <p
                className={`text-[11px] font-medium ${
                  isAdmin ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                {isAdmin ? 'Admin Security Console' : 'Lost & Found Portal'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1 rounded-lg hover:bg-slate-100/10"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;

            let btnClass = '';
            if (isAdmin) {
              btnClass = active
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white';
            } else {
              btnClass = active
                ? 'bg-indigo-50 text-indigo-700 font-semibold'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900';
            }

            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition ${btnClass}`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== null && item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${item.badgeColor}`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Footer */}
        <div
          className={`p-3 border-t ${
            isAdmin ? 'border-slate-800' : 'border-slate-100'
          }`}
        >
          <div
            className={`px-3 py-2.5 rounded-xl mb-2 ${
              isAdmin ? 'bg-slate-900' : 'bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold truncate">{user?.fullName}</p>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isAdmin
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-indigo-100 text-indigo-700'
                }`}
              >
                {user?.role}
              </span>
            </div>
            <p
              className={`text-[11px] truncate mt-0.5 ${
                isAdmin ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {user?.collegeId} • {user?.department}
            </p>
            <p
              className={`text-[10px] mt-1 ${
                isAdmin ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              {isFirebaseConfigured ? '● Firebase Connected' : '● Local Demo Mode'}
            </p>
          </div>

          <button
            onClick={onLogout}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition ${
              isAdmin
                ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                : 'text-slate-600 hover:bg-rose-50 hover:text-rose-700'
            }`}
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
