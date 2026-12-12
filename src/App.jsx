import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  logoutUser,
  onAuthChange,
  subscribeClaims,
  subscribeReports,
} from './services/firebase';
import { computeAllMatches } from './services/matchingEngine';
import { ToastProvider, useToast } from './components/Toast';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { TopBar } from './components/TopBar';
import { DashboardModule } from './components/DashboardModule';
import { ReportFormModule } from './components/ReportFormModule';
import { ExplorerModule } from './components/ExplorerModule';
import { SmartMatchesModule } from './components/SmartMatchesModule';
import { AdminModule } from './components/AdminModule';
import { AnalyticsModule } from './components/AnalyticsModule';
import { ClaimModal } from './components/ClaimModal';
import {
  AdminVerificationGate,
  StudentProfileRequired,
  VerificationRequired,
} from './components/SecurityGates';
import { ADMIN_EMAIL } from './services/firebase';

function CampusConnectApp() {
  const { addToast } = useToast();
  const [user, setUser] = useState(null);
  const lastAuthUid = useRef(null);
  const [adminOtpVerified, setAdminOtpVerified] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [reports, setReports] = useState([]);
  const [claims, setClaims] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [targetMatchReportId, setTargetMatchReportId] = useState(null);

  const [claimModalState, setClaimModalState] = useState({
    isOpen: false,
    foundReport: null,
    lostReport: null,
    matchScore: null,
  });

  useEffect(() => {
    const unsubAuth = onAuthChange((u) => {
      const secureUser = u
        ? {
            ...u,
            role:
              u.email?.toLowerCase() === ADMIN_EMAIL
                ? 'Admin'
                : u.role === 'Admin'
                  ? 'Student'
                  : u.role,
          }
        : null;
      setUser(secureUser);
      setAuthReady(true);
      const currentUid = secureUser?.uid || null;
      if (lastAuthUid.current !== currentUid) {
        lastAuthUid.current = currentUid;
        setAdminOtpVerified(Boolean(secureUser?.adminOtpVerified));
      }
      if (secureUser && secureUser.role !== 'Admin') {
        setActiveTab((prev) => (prev === 'admin' ? 'dashboard' : prev));
      }
    }, (error) => {
      addToast(error.message || 'Could not load your account profile.', 'error');
    });

    return () => {
      unsubAuth?.();
    };
  }, [addToast]);

  useEffect(() => {
    if (user?.role !== 'Admin' || !user.adminOtpVerified || !user.adminOtpExpiresAt) {
      return undefined;
    }
    const expiresIn = Math.max(0, user.adminOtpExpiresAt * 1000 - Date.now());
    const timeout = window.setTimeout(() => setAdminOtpVerified(false), expiresIn);
    return () => window.clearTimeout(timeout);
  }, [user?.uid, user?.role, user?.adminOtpVerified, user?.adminOtpExpiresAt]);

  useEffect(() => {
    if (!user?.verified) {
      setReports([]);
      setClaims([]);
      return undefined;
    }
    const handleSubscriptionError = (error) => {
      addToast(error.message || 'Could not load live campus data.', 'error');
    };
    const unsubReports = subscribeReports(setReports, handleSubscriptionError);
    const unsubClaims = subscribeClaims(setClaims, user, handleSubscriptionError);
    return () => {
      unsubReports?.();
      unsubClaims?.();
    };
  }, [user?.uid, user?.verified, user?.role, user?.adminOtpVerified, addToast]);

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
          (!user ||
            r.reporterUid === user.uid ||
            r.reporterEmail === user.email ||
            r.reportedBy === user.fullName)
      ),
    [reports, user]
  );

  const handleLogout = async () => {
    try {
      await logoutUser();
      setAdminOtpVerified(false);
      setActiveTab('dashboard');
      addToast('Signed out of Campus Connect.', 'info');
    } catch (error) {
      addToast(error.message || 'Could not sign out.', 'error');
    }
  };

  const handleViewMatchesForReport = (reportId) => {
    setTargetMatchReportId(reportId);
    setActiveTab('matches');
  };

  const openClaimModal = (foundReport, lostReport = null, matchScore = null) => {
    if (
      foundReport?.reporterUid === user?.uid ||
      (foundReport?.reporterEmail && foundReport.reporterEmail.toLowerCase() === user?.email?.toLowerCase())
    ) {
      addToast('You cannot claim an item that you reported yourself.', 'error');
      return;
    }
    setClaimModalState({
      isOpen: true,
      foundReport,
      lostReport,
      matchScore,
    });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] text-sm font-semibold text-[#717171]">
        Loading Campus Connect...
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LandingPage
          reports={reports}
          matches={smartMatches}
          onOpenAuth={() => setAuthModalOpen(true)}
        />
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={() => setActiveTab('dashboard')}
        />
      </>
    );
  }

  if (!user.verified) {
    return (
      <VerificationRequired
        user={user}
        onVerified={(profile) => setUser(profile)}
      />
    );
  }

  if (user.role === 'Student' && !user.usn) {
    return (
      <StudentProfileRequired
        user={user}
        onComplete={(profile) => setUser(profile)}
      />
    );
  }

  if (user.role === 'Admin' && !adminOtpVerified) {
    return (
      <AdminVerificationGate
        user={user}
        onLogout={handleLogout}
        onVerified={(authorization) => {
          setAdminOtpVerified(true);
          setUser((current) => ({
            ...current,
            adminOtpVerified: true,
            adminOtpExpiresAt: authorization?.expiresAt || current.adminOtpExpiresAt,
          }));
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <TopBar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab !== 'matches') setTargetMatchReportId(null);
          setActiveTab(tab);
        }}
        user={user}
        onLogout={handleLogout}
        pendingClaimsCount={pendingClaimsCount}
        smartMatchCount={smartMatches.length}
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

        {activeTab === 'admin' && user.role === 'Admin' && adminOtpVerified && (
          <AdminModule reports={reports} claims={claims} />
        )}

        {activeTab === 'analytics' && <AnalyticsModule reports={reports} />}
      </main>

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
