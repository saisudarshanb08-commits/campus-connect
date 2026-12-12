import React, { useEffect, useMemo, useState } from 'react';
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
import { AdminVerificationGate } from './components/SecurityGates';
import { ADMIN_EMAIL } from './services/firebase';

function CampusConnectApp() {
  const { addToast } = useToast();
  const [user, setUser] = useState(null);
  const [studentPreview, setStudentPreview] = useState(false);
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
      if (secureUser?.role === 'Admin') {
        setStudentPreview(false);
        setActiveTab('dashboard');
      } else if (secureUser) {
        setStudentPreview(false);
        setActiveTab('explorer');
      }
    }, (error) => {
      addToast(error.message || 'Could not load your account profile.', 'error');
    });

    return () => {
      unsubAuth?.();
    };
  }, [addToast]);

  useEffect(() => {
    if (!user) {
      setReports([]);
      setClaims([]);
      return undefined;
    }
    const handleSubscriptionError = (error) => {
      addToast(error.message || 'Could not load live campus data.', 'error');
    };
    const unsubReports = subscribeReports(setReports, handleSubscriptionError);
    const subscriptionUser = studentPreview && user.role === 'Admin'
      ? { ...user, role: 'Student' }
      : user;
    const unsubClaims = subscribeClaims(setClaims, subscriptionUser, handleSubscriptionError);
    return () => {
      unsubReports?.();
      unsubClaims?.();
    };
  }, [user?.uid, user?.role, studentPreview, addToast]);

  const interfaceUser = studentPreview && user?.role === 'Admin'
    ? { ...user, role: 'Student' }
    : user;

  const smartMatches = useMemo(() => computeAllMatches(reports), [reports]);
  const myReports = useMemo(
    () => reports.filter((report) => report.reporterUid === interfaceUser?.uid),
    [reports, interfaceUser?.uid]
  );
  const myMatches = useMemo(
    () =>
      smartMatches.filter(
        (match) =>
          match.lostReport.reporterUid === interfaceUser?.uid ||
          match.foundReport.reporterUid === interfaceUser?.uid
      ),
    [smartMatches, interfaceUser?.uid]
  );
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
          (!interfaceUser ||
            r.reporterUid === interfaceUser.uid ||
            r.reporterEmail === interfaceUser.email ||
            r.reportedBy === interfaceUser.fullName)
      ),
    [reports, interfaceUser]
  );

  const handleLogout = async () => {
    try {
      await logoutUser();
      setStudentPreview(false);
      setActiveTab('dashboard');
      addToast('Signed out of Campus Connect.', 'info');
    } catch (error) {
      addToast(error.message || 'Could not sign out.', 'error');
    }
  };

  const handleAuthenticatedUser = (authenticatedUser) => {
    const isAdmin = authenticatedUser?.email?.toLowerCase() === ADMIN_EMAIL;
    setUser({
      ...authenticatedUser,
      role: isAdmin ? 'Admin' : 'Student',
    });
    setStudentPreview(false);
    setActiveTab(isAdmin ? 'dashboard' : 'explorer');
  };

  const handleViewMatchesForReport = (reportId) => {
    setTargetMatchReportId(reportId);
    setActiveTab(interfaceUser?.role === 'Admin' ? 'matches' : 'activity');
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
      <div className="dark-app min-h-screen flex items-center justify-center text-sm font-semibold text-[#717171]">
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
          onSuccess={handleAuthenticatedUser}
        />
      </>
    );
  }

  if (user.role === 'Admin' && !user.verified && !studentPreview) {
    return (
      <AdminVerificationGate
        user={interfaceUser}
        onLogout={handleLogout}
        onStudentPreview={() => {
          setStudentPreview(true);
          setActiveTab('explorer');
        }}
      />
    );
  }

  return (
    <div className="dark-app min-h-screen flex flex-col">
      <TopBar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab !== 'matches') setTargetMatchReportId(null);
          setActiveTab(tab);
        }}
        user={interfaceUser}
        onLogout={handleLogout}
        pendingClaimsCount={pendingClaimsCount}
        smartMatchCount={interfaceUser.role === 'Admin' ? smartMatches.length : myMatches.length}
        isAdminAccount={user.role === 'Admin'}
        isStudentPreview={studentPreview}
        onToggleStudentView={() => {
          setStudentPreview((current) => !current);
          setActiveTab(studentPreview ? 'dashboard' : 'explorer');
        }}
        onQuickReport={() => setActiveTab('report')}
      />

      <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
        {activeTab === 'dashboard' && interfaceUser.role === 'Admin' && (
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
            user={interfaceUser}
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
            reporterUid={interfaceUser.role === 'Admin' ? undefined : interfaceUser.uid}
            targetReportId={targetMatchReportId}
            onClearTargetReport={() => setTargetMatchReportId(null)}
            onClaimMatch={(found, lost, score) =>
              openClaimModal(found, lost, score)
            }
          />
        )}

        {activeTab === 'activity' && interfaceUser.role !== 'Admin' && (
          <div className="space-y-6">
            <DashboardModule
              reports={myReports}
              matches={myMatches}
              onNavigate={(tab) => setActiveTab(tab === 'matches' ? 'activity' : tab)}
              onViewMatchesForReport={handleViewMatchesForReport}
              onClaimReport={(found) => openClaimModal(found)}
            />
            <SmartMatchesModule
              reports={reports}
              reporterUid={interfaceUser.uid}
              targetReportId={targetMatchReportId}
              onClearTargetReport={() => setTargetMatchReportId(null)}
              onClaimMatch={(found, lost, score) => openClaimModal(found, lost, score)}
            />
          </div>
        )}

        {activeTab === 'admin' && user.role === 'Admin' && !studentPreview && (
          <AdminModule reports={reports} claims={claims} />
        )}

        {activeTab === 'analytics' && interfaceUser.role === 'Admin' && <AnalyticsModule reports={reports} />}
      </main>

      {studentPreview && user.role === 'Admin' && (
        <div className="fixed bottom-4 right-4 z-40 rounded-lg border border-[#A5D6A7] bg-white p-3 text-xs font-semibold text-[#4D4D4D] shadow-lg">
          Student view preview is active.
        </div>
      )}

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
        user={interfaceUser}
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
