import React, { useMemo, useState } from 'react';
import {
  Leaf,
  ArrowRight,
  BookOpen,
  Utensils,
  Cpu,
  Code2,
  Wrench,
  Trophy,
  Building2,
  GraduationCap,
  Users,
  ShieldCheck,
  AlertTriangle,
  PackageCheck,
  Sparkles,
  CheckCircle2,
  MapPin,
  Calendar,
} from 'lucide-react';

const HERO_SLIDES = [
  {
    top: 'Recover lost campus items',
    highlight: 'in minutes, not days',
    sub: 'Automated 5-factor smart matching connects lost item reports with found items across every academic block and campus facility.',
  },
  {
    top: 'Verify ownership securely',
    highlight: 'with private proof',
    sub: 'Students submit hidden identifying details reviewed side-by-side by Campus Security before any handover is approved.',
  },
  {
    top: 'Track campus recovery',
    highlight: 'in real time',
    sub: 'Powered by Cloud Firestore and live Recharts analytics to spot campus hotspots and accelerate item returns.',
  },
];

const CAMPUS_ZONES = [
  { label: 'Main Library', icon: BookOpen },
  { label: 'Canteen', icon: Utensils },
  { label: 'AI & DS Block', icon: Cpu },
  { label: 'CSE Block', icon: Code2 },
  { label: 'Mechanical Block', icon: Wrench },
  { label: 'Sports Complex', icon: Trophy },
  { label: 'Admin Office', icon: Building2 },
];

/* Flat Vector SVG Illustrations */
function HeroDashboardIllustration() {
  return (
    <svg viewBox="0 0 420 310" className="w-full max-w-md mx-auto" fill="none">
      <rect x="24" y="24" width="372" height="250" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
      <rect x="24" y="24" width="372" height="36" rx="14" fill="#263238" />
      <circle cx="46" cy="42" r="5" fill="#4CAF4F" />
      <circle cx="62" cy="42" r="5" fill="#A5D6A7" />
      <circle cx="78" cy="42" r="5" fill="#E8F5E9" />
      <rect x="44" y="80" width="145" height="84" rx="8" fill="#F5F7FA" stroke="#E5E7EB" />
      <rect x="56" y="94" width="60" height="8" rx="4" fill="#4D4D4D" />
      <rect x="56" y="110" width="110" height="6" rx="3" fill="#9CA3AF" />
      <rect x="56" y="124" width="90" height="6" rx="3" fill="#9CA3AF" />
      <rect x="56" y="140" width="70" height="14" rx="7" fill="#E8F5E9" />
      <rect x="206" y="80" width="170" height="170" rx="8" fill="#E8F5E9" />
      <circle cx="291" cy="136" r="34" fill="#4CAF4F" />
      <path d="M276 136L286 146L307 125" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="234" y="186" width="114" height="10" rx="5" fill="#2E7D32" />
      <rect x="250" y="206" width="82" height="8" rx="4" fill="#4CAF4F" opacity="0.7" />
      <rect x="44" y="178" width="145" height="72" rx="8" fill="#F5F7FA" stroke="#E5E7EB" />
      <rect x="56" y="194" width="118" height="10" rx="5" fill="#E5E7EB" />
      <rect x="56" y="194" width="102" height="10" rx="5" fill="#4CAF4F" />
      <rect x="56" y="216" width="84" height="8" rx="4" fill="#4D4D4D" opacity="0.6" />
    </svg>
  );
}

function MatchingVectorIllustration() {
  return (
    <svg viewBox="0 0 380 280" className="w-full max-w-sm mx-auto" fill="none">
      <circle cx="190" cy="140" r="110" fill="#E8F5E9" />
      <rect x="56" y="76" width="112" height="130" rx="10" fill="#FFFFFF" stroke="#D1D5DB" strokeWidth="2" />
      <rect x="212" y="76" width="112" height="130" rx="10" fill="#FFFFFF" stroke="#D1D5DB" strokeWidth="2" />
      <rect x="74" y="96" width="76" height="10" rx="5" fill="#4D4D4D" />
      <rect x="74" y="116" width="56" height="8" rx="4" fill="#9CA3AF" />
      <rect x="74" y="134" width="66" height="8" rx="4" fill="#9CA3AF" />
      <rect x="74" y="160" width="76" height="24" rx="6" fill="#F5F7FA" />
      <rect x="230" y="96" width="76" height="10" rx="5" fill="#4D4D4D" />
      <rect x="230" y="116" width="56" height="8" rx="4" fill="#9CA3AF" />
      <rect x="230" y="134" width="66" height="8" rx="4" fill="#9CA3AF" />
      <rect x="230" y="160" width="76" height="24" rx="6" fill="#E8F5E9" />
      <circle cx="190" cy="140" r="28" fill="#4CAF4F" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M178 140L186 148L203 131" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function VerificationVectorIllustration() {
  return (
    <svg viewBox="0 0 380 280" className="w-full max-w-sm mx-auto" fill="none">
      <circle cx="190" cy="140" r="108" fill="#F5F7FA" />
      <rect x="112" y="36" width="156" height="212" rx="18" fill="#263238" />
      <rect x="124" y="52" width="132" height="180" rx="10" fill="#FFFFFF" />
      <circle cx="190" cy="108" r="30" fill="#E8F5E9" />
      <rect x="176" y="102" width="28" height="22" rx="4" fill="#4CAF4F" />
      <path d="M182 102V96C182 91.5 185.5 88 190 88C194.5 88 198 91.5 198 96V102" stroke="#2E7D32" strokeWidth="3.5" />
      <rect x="146" y="154" width="88" height="10" rx="5" fill="#4D4D4D" />
      <rect x="154" y="172" width="72" height="8" rx="4" fill="#9CA3AF" />
      <rect x="146" y="194" width="88" height="22" rx="6" fill="#4CAF4F" />
    </svg>
  );
}

export function LandingPage({ reports, matches, onOpenAuth }) {
  const [slideIdx, setSlideIdx] = useState(0);

  const totalLost = useMemo(() => reports.filter((r) => r.type === 'Lost').length, [reports]);
  const totalFound = useMemo(() => reports.filter((r) => r.type === 'Found').length, [reports]);
  const recoveredCount = useMemo(
    () => reports.filter((r) => r.status === 'Recovered').length,
    [reports]
  );

  const previewReports = useMemo(() => reports.slice(0, 3), [reports]);
  const activeSlide = HERO_SLIDES[slideIdx];

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#4D4D4D]">
      {/* 1. Clean Top Navigation Bar (#FFFFFF) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left Logo */}
          <a href="#home" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-md bg-[#E8F5E9] text-[#4CAF4F] flex items-center justify-center">
              <Leaf className="w-5 h-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#263238]">
              Campus Connect
            </span>
          </a>

          {/* Center Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#4D4D4D]">
            <a href="#home" className="hover:text-[#4CAF4F] transition">
              Home
            </a>
            <button
              onClick={onOpenAuth}
              className="hover:text-[#4CAF4F] transition"
            >
              Report Item
            </button>
            <a href="#smart-matching" className="hover:text-[#4CAF4F] transition">
              Smart Matches
            </a>
            <a href="#live-feed" className="hover:text-[#4CAF4F] transition">
              Live Feed
            </a>
            <a href="#impact-stats" className="hover:text-[#4CAF4F] transition">
              Analytics
            </a>
          </nav>

          {/* Solid Emerald CTA */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#4CAF4F] hover:bg-[#388E3C] text-white text-xs sm:text-sm font-semibold shadow-sm transition shrink-0"
            >
              Sign In / Launch App
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. Split Hero Section (#F5F7FA) */}
      <section id="home" className="bg-[#F5F7FA] py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.15] text-[#4D4D4D]">
                {activeSlide.top}{' '}
                <span className="text-[#4CAF4F] block sm:inline">{activeSlide.highlight}</span>
              </h1>
              <p className="text-sm sm:text-base text-[#717171] leading-relaxed max-w-xl">
                {activeSlide.sub}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#4CAF4F] hover:bg-[#388E3C] text-white text-sm font-semibold shadow-sm transition"
                >
                  Report Lost / Found
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-white border border-gray-200 hover:border-[#4CAF4F] text-[#4D4D4D] text-sm font-semibold transition"
                >
                  Sign In
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroDashboardIllustration />
            </div>
          </div>

          {/* 3-Dot Pagination Indicator */}
          <div className="flex items-center justify-center gap-2.5 mt-10">
            {HERO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`Highlight ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all ${
                  slideIdx === idx ? 'w-6 bg-[#4CAF4F]' : 'w-2.5 bg-[#A5D6A7]'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Campus Zones Strip (#FFFFFF) */}
      <section className="bg-[#FFFFFF] py-12 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#4D4D4D]">
              Supported Across Campus
            </h2>
            <p className="text-sm text-[#717171] mt-1">
              Connected with every major academic block and facility
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 pt-2">
            {CAMPUS_ZONES.map(({ label, icon: Icon }) => (
              <div
                key={label}
                className="group p-3.5 rounded-lg bg-[#F5F7FA] hover:bg-[#E8F5E9] border border-gray-100 transition flex flex-col items-center gap-2"
              >
                <Icon className="w-6 h-6 text-[#717171] group-hover:text-[#4CAF4F] transition" />
                <span className="text-xs font-semibold text-[#4D4D4D]">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. 3-Column User Role Cards (#FFFFFF) */}
      <section className="bg-[#FFFFFF] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#4D4D4D]">
              Manage your entire campus recovery in a single system
            </h2>
            <p className="text-sm text-[#717171] mt-2">Who is Campus Connect built for?</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Students',
                desc: 'Report lost belongings, view instant smart matches, and submit ownership claims.',
                icon: GraduationCap,
                role: 'Student',
              },
              {
                title: 'Faculty & Staff',
                desc: 'Log items found in lecture halls or labs and track return status effortlessly.',
                icon: Users,
                role: 'Faculty',
              },
              {
                title: 'Campus Administrators',
                desc: 'Verify private ownership details, approve handovers, and monitor recovery analytics.',
                icon: ShieldCheck,
                role: 'Admin',
              },
            ].map(({ title, desc, icon: Icon }) => (
              <div
                key={title}
              className="saas-card p-7 text-center space-y-4"
              >
                <div className="relative w-14 h-14 mx-auto">
                  <div className="absolute -top-1 -right-1 w-10 h-10 rounded-tl-lg rounded-br-2xl bg-[#E8F5E9]" />
                  <div className="relative w-14 h-14 flex items-center justify-center text-[#2E7D32]">
                    <Icon className="w-8 h-8" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-[#4D4D4D]">{title}</h3>
                <p className="text-xs sm:text-sm text-[#717171] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Split Feature Section 1 (#FFFFFF) */}
      <section id="smart-matching" className="bg-[#FFFFFF] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <MatchingVectorIllustration />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#4D4D4D]">
              5-Factor Smart Matching Engine
            </h2>
            <p className="text-sm sm:text-base text-[#717171] leading-relaxed">
              Whenever a Lost or Found report is submitted, Campus Connect automatically scores
              every active opposite-type report out of 100 points: <strong>Item Name (30%)</strong>,{' '}
              <strong>Category (20%)</strong>, <strong>Colour (20%)</strong>,{' '}
              <strong>Campus Location (20%)</strong>, and <strong>Date Proximity (10%)</strong>.
            </p>
            <div className="pt-2">
              <button
                onClick={onOpenAuth}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-[#4CAF4F] hover:bg-[#388E3C] text-white text-sm font-semibold shadow-sm transition"
              >
                View Smart Matches
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Campus Impact Stats Banner (#F5F7FA) */}
      <section id="impact-stats" className="bg-[#F5F7FA] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#4D4D4D] leading-snug">
              Helping our campus{' '}
              <span className="text-[#4CAF4F] block">reunite belongings faster</span>
            </h2>
            <p className="text-sm text-[#717171]">
              Real-time recovery metrics powered by Cloud Firestore
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-6">
            {[
              { label: 'Total Lost Reports', value: totalLost, icon: AlertTriangle },
              { label: 'Total Found Reports', value: totalFound, icon: PackageCheck },
              { label: 'Potential Matches', value: matches.length, icon: Sparkles },
              { label: 'Items Recovered', value: recoveredCount, icon: CheckCircle2 },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-[#E8F5E9] text-[#4CAF4F] flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#4D4D4D]">{value}</p>
                  <p className="text-xs text-[#717171] font-medium">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Split Feature Section 2 (#FFFFFF) */}
      <section className="bg-[#FFFFFF] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <VerificationVectorIllustration />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#4D4D4D]">
              Private Ownership Verification Before Handover
            </h2>
            <p className="text-sm sm:text-base text-[#717171] leading-relaxed">
              Claimants submit hidden identifying details—such as lockscreen wallpapers, engraved
              initials, or pouch contents—that never appear on the public feed. Campus
              administrators review Lost, Found, and Proof side-by-side before marking items
              Recovered.
            </p>
            <div className="pt-2">
              <button
                onClick={onOpenAuth}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-[#4CAF4F] hover:bg-[#388E3C] text-white text-sm font-semibold shadow-sm transition"
              >
                Explore Live Feed
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Recent Lost & Found Preview Cards (#FFFFFF) */}
      <section id="live-feed" className="bg-[#FFFFFF] pb-16 pt-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#4D4D4D]">
              Recent Campus Reports
            </h2>
            <p className="text-sm text-[#717171] mt-1">
              Latest items logged by students and faculty
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {previewReports.map((item) => (
              <div key={item.id} className="flex flex-col">
                <div className="h-44 rounded-lg bg-[#E8F5E9] border border-gray-100 flex flex-col items-center justify-center p-5 text-center">
                  <span className="px-3 py-1 rounded-full bg-white text-[#2E7D32] text-xs font-bold shadow-sm">
                    {item.type} • {item.id}
                  </span>
                  <p className="text-xs text-[#717171] mt-2 line-clamp-2">{item.description}</p>
                </div>
                <div className="-mt-10 mx-4 bg-white rounded-lg shadow-md border border-gray-100 p-4 text-center space-y-2">
                  <h3 className="text-sm font-bold text-[#4D4D4D] truncate">{item.itemName}</h3>
                  <div className="flex items-center justify-center gap-3 text-xs text-[#717171]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#4CAF4F]" /> {item.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#4CAF4F]" /> {item.date}
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-[#2E7D32]">
                    Status: {item.status}
                  </p>
                  <button
                    onClick={onOpenAuth}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#4CAF4F] hover:text-[#388E3C] pt-1"
                  >
                    Check Match <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Bottom CTA Banner (#F5F7FA) & Dark Footer (#263238) */}
      <section className="bg-[#F5F7FA] py-14 text-center">
        <div className="max-w-3xl mx-auto px-4 space-y-5">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#263238]">
            Lost something on campus today?
          </h2>
          <button
            onClick={onOpenAuth}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-md bg-[#4CAF4F] hover:bg-[#388E3C] text-white text-sm font-semibold shadow-sm transition"
          >
            Submit a Report <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      <footer className="bg-[#263238] text-gray-300 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-[#4CAF4F] text-white flex items-center justify-center">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Campus Connect</p>
              <p className="text-xs text-gray-400">
                Smart Lost &amp; Found Management System
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-gray-300">
            <a href="#home" className="hover:text-[#4CAF4F]">
              Home
            </a>
            <a href="#smart-matching" className="hover:text-[#4CAF4F]">
              Smart Matching
            </a>
            <a href="#live-feed" className="hover:text-[#4CAF4F]">
              Live Feed
            </a>
            <button onClick={onOpenAuth} className="hover:text-[#4CAF4F]">
              Launch App
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
