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
    { id: 'dashboard', label: 'Overview & Feed', icon: LayoutDashboard },
    { id: 'report', label: 'Report Lost / Found', icon: PlusCircle },
    { id: 'matches', label: 'Smart Matches', icon: Sparkles, badge: smartMatchCount > 0 ? smartMatchCount : null, badgeColor: 'bg-[#E5B84B] text-[#1D3C3B]' },
    { id: 'explorer', label: 'Search Explorer', icon: Search },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    ...(isAdmin
      ? [
          {
            id: 'admin',
            label: 'Admin Verification',
            icon: ShieldCheck,
            badge: pendingClaimsCount > 0 ? pendingClaimsCount : null,
            badgeColor: 'bg-[#E5B84B] text-[#1D3C3B]',
          },
        ]
      : []),
  ];

  const handleSelect = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-[#1D3C3B]/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-68 lg:w-64 flex flex-col transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } bg-[#1D3C3B] text-white border-r border-white/10`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#E5B84B] text-[#1D3C3B] flex items-center justify-center shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold leading-tight tracking-tight">
                Campus Connect
              </p>
              <p className="text-[11px] font-medium text-[#D1E1DF]">
                {isAdmin ? 'Admin Security Console' : 'Smart Lost & Found'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-full hover:bg-white/10"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3.5 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-full text-xs sm:text-sm transition ${
                  active
                    ? 'bg-[#E5B84B] text-[#1D3C3B] font-extrabold shadow-sm'
                    : 'text-[#D1E1DF] hover:bg-white/10 hover:text-white font-semibold'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== null && item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 text-[11px] font-extrabold rounded-full ${
                      active ? 'bg-[#1D3C3B] text-white' : item.badgeColor
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-3.5 border-t border-white/10 space-y-2.5">
          <div className="p-3.5 rounded-2xl bg-[#2A4E4C]/80 border border-white/10">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold truncate text-white">{user?.fullName}</p>
              <span
                className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                  isAdmin
                    ? 'bg-[#E5B84B] text-[#1D3C3B]'
                    : 'bg-white/15 text-[#E2ECEB]'
                }`}
              >
                {user?.role}
              </span>
            </div>
            <p className="text-[11px] text-[#D1E1DF] truncate mt-1">
              {user?.collegeId} • {user?.department}
            </p>
            <p className="text-[10px] text-[#D1E1DF]/80 mt-1.5">
              {isFirebaseConfigured ? '● Firebase Cloud Synced' : '● Firebase setup required'}
            </p>
          </div>

          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-full text-xs font-bold text-[#D1E1DF] hover:bg-white/10 hover:text-white transition border border-white/10"
          >
            <LogOut className="w-4 h-4" />
            Sign Out to Showcase
          </button>
        </div>
      </aside>
    </>
  );
}
