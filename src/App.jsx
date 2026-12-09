import React, { useEffect, useMemo, useState } from 'react';
import {
  logoutUser,
  onAuthChange,
  subscribeClaims,
  subscribeReports,
} from './services/firebase';
import { computeAllMatches } from './services/matchingEngine';
import { ToastProvider, useToast } from './components/Toast';
import { AuthScreen } from './components/AuthScreen';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardModule } from './components/DashboardModule';
import { ReportFormModule } from './components/ReportFormModule';
import { ExplorerModule } from './components/ExplorerModule';
import { SmartMatchesModule } from './components/SmartMatchesModule';
import { AdminModule } from './components/AdminModule';
import { AnalyticsModule } from './components/AnalyticsModule';
import { ClaimModal } from './components/ClaimModal';

function CampusConnectApp() {
  const { addToast } = useToast();
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [reports, setReports] = useState([]);
  const [claims, setClaims] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [targetMatchReportId, setTargetMatchReportId] = useState(null);

  const [claimModalState, setClaimModalState] = useState({
    isOpen: false,
    foundReport: null,
    lostReport: null,
    matchScore: null,
  });

  useEffect(() => {
    const unsubAuth = onAuthChange((u) => {
      setUser(u);
      setAuthReady(true);
      if (u && u.role !== 'Admin') {
        setActiveTab((prev) => (prev === 'admin' ? 'dashboard' : prev));
      }
    });
    const unsubReports = subscribeReports(setReports);
    const unsubClaims = subscribeClaims(setClaims);

    return () => {
      unsubAuth?.();
      unsubReports?.();
      unsubClaims?.();
    };
  }, []);

  const smartMatches = useMemo(() => computeAllMatches(reports), [reports]);
  const pendingClaimsCount = useMemo(
    () => claims.filter((c) => c.status === 'Pending').length,
    [claims]
  );

  const userLostReports = useMemo(
    () =>
      reports.filter(
        (r) =>
          r.type === 'Lost' &&
          r.status !== 'Recovered' &&
          (!user || r.reporterEmail === user.email || r.reportedBy === user.fullName)
      ),
    [reports, user]
  );

  const handleLogout = async () => {
    await logoutUser();
    addToast('Signed out of Campus Connect.', 'info');
  };

  const handleViewMatchesForReport = (reportId) => {
    setTargetMatchReportId(reportId);
    setActiveTab('matches');
  };

  const openClaimModal = (foundReport, lostReport = null, matchScore = null) => {
    setClaimModalState({
      isOpen: true,
      foundReport,
      lostReport,
      matchScore,
    });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm font-semibold text-slate-500">
        Loading Campus Connect...
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab !== 'matches') setTargetMatchReportId(null);
          setActiveTab(tab);
        }}
        user={user}
        onLogout={handleLogout}
        pendingClaimsCount={pendingClaimsCount}
        smartMatchCount={smartMatches.length}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          user={user}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onQuickReport={() => setActiveTab('report')}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardModule
              reports={reports}
              matches={smartMatches}
              onNavigate={setActiveTab}
              onViewMatchesForReport={handleViewMatchesForReport}
              onClaimReport={(found) => openClaimModal(found)}
            />
          )}

          {activeTab === 'report' && (
            <ReportFormModule
              user={user}
              reports={reports}
              onReportCreated={(newId) => handleViewMatchesForReport(newId)}
            />
          )}

          {activeTab === 'explorer' && (
            <ExplorerModule
              reports={reports}
              onViewMatchesForReport={handleViewMatchesForReport}
              onClaimReport={(found) => openClaimModal(found)}
            />
          )}

          {activeTab === 'matches' && (
            <SmartMatchesModule
              reports={reports}
              targetReportId={targetMatchReportId}
              onClearTargetReport={() => setTargetMatchReportId(null)}
              onClaimMatch={(found, lost, score) =>
                openClaimModal(found, lost, score)
              }
            />
          )}

          {activeTab === 'admin' && user.role === 'Admin' && (
            <AdminModule reports={reports} claims={claims} />
          )}

          {activeTab === 'analytics' && <AnalyticsModule reports={reports} />}
        </main>
      </div>

      <ClaimModal
        isOpen={claimModalState.isOpen}
        onClose={() =>
          setClaimModalState({
            isOpen: false,
            foundReport: null,
            lostReport: null,
            matchScore: null,
          })
        }
        foundReport={claimModalState.foundReport}
        lostReport={claimModalState.lostReport}
        matchScore={claimModalState.matchScore}
        user={user}
        userLostReports={userLostReports}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <CampusConnectApp />
    </ToastProvider>
  );
}
