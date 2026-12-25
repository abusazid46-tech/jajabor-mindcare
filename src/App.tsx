import React, { useState, useEffect } from 'react';
import { User } from './types';
import { api } from './services/api';
import { DisclaimerBanner } from './components/DisclaimerBanner';
import { Navbar } from './components/Navbar';
import { Sidebar, NavItem } from './components/Sidebar';

import { LoginView } from './pages/LoginView';
import { DashboardView } from './pages/DashboardView';
import { DistrictView } from './pages/DistrictView';
import { PatternDetectionView } from './pages/PatternDetectionView';
import { OutreachPlanningView } from './pages/OutreachPlanningView';
import { ReferralManagementView } from './pages/ReferralManagementView';
import { DataManagementView } from './pages/DataManagementView';
import { AIAssistantView } from './pages/AIAssistantView';
import { ReportsView } from './pages/ReportsView';
import { UserManagementView } from './pages/UserManagementView';
import { AuditLogsView } from './pages/AuditLogsView';
import { SystemSettingsView } from './pages/SystemSettingsView';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentTab, setCurrentTab] = useState<NavItem>('dashboard');
  const [initializing, setInitializing] = useState(true);

  // Badge counts
  const [pendingAlertsCount, setPendingAlertsCount] = useState<number>(0);
  const [pendingRecsCount, setPendingRecsCount] = useState<number>(0);

  // Check stored token and restore user profile on mount
  useEffect(() => {
    const token = localStorage.getItem('mindcare_token');
    if (token) {
      api
        .getCurrentUser()
        .then((user) => {
          setCurrentUser(user);
          loadBadges();
        })
        .catch(() => {
          localStorage.removeItem('mindcare_token');
          setCurrentUser(null);
        })
        .finally(() => {
          setInitializing(false);
        });
    } else {
      setInitializing(false);
    }
  }, []);

  const loadBadges = async () => {
    try {
      const [alerts, recs] = await Promise.all([
        api.getAlerts({ review_status: 'Pending Review' }),
        api.getRecommendations({ priority: 'Urgent' }),
      ]);
      setPendingAlertsCount(alerts.length);
      setPendingRecsCount(recs.length);
    } catch {
      // Ignored for unauthenticated state
    }
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setCurrentTab('dashboard');
    loadBadges();
  };

  const handleLogout = () => {
    localStorage.removeItem('mindcare_token');
    setCurrentUser(null);
  };

  const handleQuickRoleSwitch = async (email: string) => {
    try {
      const res = await api.login(email, 'Mindcare@2026');
      localStorage.setItem('mindcare_token', res.access_token);
      setCurrentUser(res.user);
      loadBadges();
    } catch (err: any) {
      alert(`Role switch error: ${err.message}`);
    }
  };

  if (initializing) {
    return (
      <div className="min-h-screen bg-[#0f2942] flex items-center justify-center text-white">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-400">
            Initializing Jajabor MindCare Intelligence...
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* 1. Persistent Demonstration Disclaimer Banner */}
      <DisclaimerBanner />

      {/* 2. Top Navigation Bar */}
      <Navbar
        user={currentUser}
        onLogout={handleLogout}
        onSwitchRole={handleQuickRoleSwitch}
      />

      {/* 3. Main Layout: Sidebar + Active Module */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          userRole={currentUser.role}
          pendingAlertsCount={pendingAlertsCount}
          pendingRecsCount={pendingRecsCount}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {currentTab === 'dashboard' && (
            <DashboardView
              currentUser={currentUser}
              onNavigateToTab={(t) => setCurrentTab(t as NavItem)}
            />
          )}

          {currentTab === 'districts' && (
            <DistrictView
              currentUser={currentUser}
              onNavigateToTab={(t) => setCurrentTab(t as NavItem)}
            />
          )}

          {currentTab === 'alerts' && (
            <PatternDetectionView currentUser={currentUser} />
          )}

          {currentTab === 'outreach' && (
            <OutreachPlanningView currentUser={currentUser} />
          )}

          {currentTab === 'referrals' && (
            <ReferralManagementView currentUser={currentUser} />
          )}

          {currentTab === 'ingestion' && (
            <DataManagementView currentUser={currentUser} />
          )}

          {currentTab === 'assistant' && (
            <AIAssistantView currentUser={currentUser} />
          )}

          {currentTab === 'reports' && (
            <ReportsView currentUser={currentUser} />
          )}

          {currentTab === 'users' && (
            <UserManagementView currentUser={currentUser} />
          )}

          {currentTab === 'audit' && (
            <AuditLogsView currentUser={currentUser} />
          )}

          {currentTab === 'settings' && (
            <SystemSettingsView currentUser={currentUser} />
          )}
        </main>
      </div>
    </div>
  );
};

