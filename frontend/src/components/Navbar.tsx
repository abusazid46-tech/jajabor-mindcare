import React from 'react';
import { User, LogOut, Shield, MapPin, Activity, HelpCircle } from 'lucide-react';
import { User as UserType } from '../types';

interface NavbarProps {
  user: UserType | null;
  onLogout: () => void;
  onSwitchRole?: (email: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onLogout, onSwitchRole }) => {
  const roleDisplayNames: Record<string, string> = {
    state_admin: 'State Administrator (Statewide Demo)',
    district_manager: 'District Programme Manager (District Demo)',
    counsellor: 'Healthcare Professional / Counsellor [DEMO]',
    data_analyst: 'Public Health Data Analyst [DEMO]',
    system_admin: 'System & Security Admin [DEMO]',
  };

  const demoAccounts = [
    { email: 'state.admin.demo@example.org', label: 'State Admin [DEMO] (Statewide Overview)' },
    { email: 'kamrup.manager.demo@example.org', label: 'DPM Kamrup [DEMO] (Kamrup Metro Locked)' },
    { email: 'barpeta.manager.demo@example.org', label: 'DPM Barpeta [DEMO] (Barpeta Locked)' },
    { email: 'counsellor.demo@example.org', label: 'Senior Counsellor [DEMO] (Referral Intake)' },
    { email: 'data.analyst.demo@example.org', label: 'Data Analyst [DEMO] (Telemetry & Models)' },
    { email: 'system.admin.demo@example.org', label: 'System Admin [DEMO] (Security & Audit)' },
  ];

  return (
    <header className="bg-[#0f2942] border-b border-slate-700 text-white sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Left */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-400 shadow-sm">
              <Activity className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs uppercase font-bold tracking-widest text-teal-400">
                  Jajabor AI
                </span>
                <span className="text-[10px] bg-slate-800 text-teal-300 px-1.5 py-0.5 rounded font-mono border border-slate-700">
                  NESFIC-D-29 DEMO
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center space-x-1.5">
                <span>JAJABOR MINDCARE INTELLIGENCE</span>
              </h1>
            </div>
          </div>

          {/* User & Role Controls Right */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Quick Demo Role Switcher */}
            {onSwitchRole && (
              <div className="hidden lg:flex items-center space-x-2 bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-700">
                <span className="text-[11px] text-slate-400 font-medium">Quick Demo Role:</span>
                <select
                  value={user?.email || ''}
                  onChange={(e) => onSwitchRole(e.target.value)}
                  className="bg-transparent text-xs text-teal-300 font-medium focus:outline-none cursor-pointer"
                >
                  {demoAccounts.map((acc) => (
                    <option key={acc.email} value={acc.email} className="bg-slate-900 text-white">
                      {acc.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Profile info */}
            {user && (
              <div className="flex items-center space-x-2 text-right">
                <div className="hidden sm:block">
                  <div className="text-xs font-semibold text-white leading-tight">
                    {user.full_name}
                  </div>
                  <div className="text-[11px] text-teal-400 font-medium flex items-center justify-end space-x-1">
                    <Shield className="w-3 h-3 inline" />
                    <span>{roleDisplayNames[user.role] || user.role}</span>
                    {user.district && (
                      <span className="text-slate-300 font-normal">
                        • <MapPin className="w-3 h-3 inline text-amber-400" /> {user.district}
                      </span>
                    )}
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold text-xs ring-2 ring-teal-400/40">
                  {user.full_name.charAt(0)}
                </div>
              </div>
            )}

            {/* Logout button */}
            <button
              onClick={onLogout}
              title="Sign Out"
              className="p-2 text-slate-300 hover:text-rose-400 hover:bg-slate-800/60 rounded-md transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

