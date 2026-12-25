import React from 'react';
import {
  LayoutDashboard,
  Map,
  AlertTriangle,
  CalendarCheck,
  UserCheck,
  Database,
  Bot,
  FileSpreadsheet,
  Users,
  ShieldAlert,
  Sliders,
  Sparkles
} from 'lucide-react';
import { UserRole } from '../types';

export type NavItem =
  | 'dashboard'
  | 'districts'
  | 'alerts'
  | 'outreach'
  | 'referrals'
  | 'ingestion'
  | 'assistant'
  | 'reports'
  | 'users'
  | 'audit'
  | 'settings';

interface SidebarProps {
  currentTab: NavItem;
  onSelectTab: (tab: NavItem) => void;
  userRole?: UserRole;
  pendingAlertsCount?: number;
  pendingRecsCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  userRole,
  pendingAlertsCount = 0,
  pendingRecsCount = 0,
}) => {
  const menuItems = [
    {
      id: 'dashboard' as NavItem,
      label: 'Main Dashboard',
      icon: LayoutDashboard,
      description: 'Longitudinal service demand & KPIs',
    },
    {
      id: 'districts' as NavItem,
      label: 'District Intelligence',
      icon: Map,
      description: 'Assam map & block drilldown',
    },
    {
      id: 'alerts' as NavItem,
      label: 'AI Pattern Detection',
      icon: AlertTriangle,
      badge: pendingAlertsCount > 0 ? pendingAlertsCount : undefined,
      badgeColor: 'bg-rose-500 text-white',
      description: 'Z-score & Isolation Forest anomalies',
    },
    {
      id: 'outreach' as NavItem,
      label: 'Demonstration Planning Proposals',
      icon: CalendarCheck,
      badge: pendingRecsCount > 0 ? pendingRecsCount : undefined,
      badgeColor: 'bg-amber-500 text-slate-950',
      description: 'Camp proposals & resource options',
    },
    {
      id: 'referrals' as NavItem,
      label: 'Referral & Follow-Up Management',
      icon: UserCheck,
      description: 'Pseudonymous coordination & follow-up',
    },
    {
      id: 'ingestion' as NavItem,
      label: 'Proposed Data Ingestion Hub',
      icon: Database,
      description: 'CSV mapping & validation engine',
    },
    {
      id: 'assistant' as NavItem,
      label: 'AI Planning Assistant',
      icon: Bot,
      isAi: true,
      description: 'Data-grounded administrative query',
    },
    {
      id: 'reports' as NavItem,
      label: 'Reports & Analytics',
      icon: FileSpreadsheet,
      description: 'PDF, Excel & CSV report exports',
    },
  ];

  // Administrative items
  const adminItems = [
    {
      id: 'users' as NavItem,
      label: 'User Management',
      icon: Users,
      description: 'Roles, permissions & credentials',
      roles: ['state_admin', 'system_admin'],
    },
    {
      id: 'audit' as NavItem,
      label: 'Governance Audit Logs',
      icon: ShieldAlert,
      description: 'Privacy-conscious access & audit trail',
      roles: ['state_admin', 'system_admin'],
    },
    {
      id: 'settings' as NavItem,
      label: 'System Settings',
      icon: Sliders,
      description: 'Model parameters & retention policy',
    },
  ];

  return (
    <aside className="w-64 bg-[#0f2942] text-slate-200 border-r border-slate-700 flex flex-col shrink-0 min-h-[calc(100vh-6rem)]">
      <div className="p-3 text-[11px] uppercase tracking-wider font-bold text-slate-400 border-b border-slate-800">
        Decision Intelligence Modules
      </div>
      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-xs font-medium transition group ${
                isActive
                  ? 'bg-teal-600 text-white font-semibold shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : item.isAi ? 'text-teal-400' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <div className="truncate">
                  <div className="flex items-center space-x-1.5">
                    <span>{item.label}</span>
                    {item.isAi && (
                      <span className="text-[9px] bg-teal-500/20 text-teal-300 px-1 py-0.2 rounded font-mono font-bold">
                        AI
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ml-1.5 ${item.badgeColor}`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-3 pb-1">
          <div className="px-3 text-[11px] uppercase tracking-wider font-bold text-slate-400 border-t border-slate-800 pt-3">
            Governance & Settings
          </div>
        </div>

        {adminItems
          .filter((item) => !item.roles || (userRole && item.roles.includes(userRole)))
          .map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-left text-xs font-medium transition ${
                  isActive
                    ? 'bg-teal-600 text-white font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
      </nav>

      {/* Safety Notice Footer */}
      <div className="p-3 bg-slate-900/60 border-t border-slate-800 text-[10px] text-slate-400 leading-tight">
        <div className="font-semibold text-slate-300 flex items-center space-x-1 mb-1">
          <Sparkles className="w-3 h-3 text-teal-400" />
          <span>Decision-Support System</span>
        </div>
        Non-diagnostic administrative intelligence platform. Clinical assessments remain under authorized medical oversight.
      </div>
    </aside>
  );
};

