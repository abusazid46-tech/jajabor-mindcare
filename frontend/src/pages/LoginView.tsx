import React, { useState } from 'react';
import { Activity, Shield, Lock, Mail, ArrowRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { User } from '../types';
import { api } from '../services/api';

interface LoginViewProps {
  onLoginSuccess: (user: User, token: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('state.admin.demo@example.org');
  const [password, setPassword] = useState('Mindcare@2026');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.login(email, password);
      localStorage.setItem('mindcare_token', res.access_token);
      onLoginSuccess(res.user, res.access_token);
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const demoRoles = [
    {
      title: 'State Administrator [DEMO]',
      role: 'state_admin',
      email: 'state.admin.demo@example.org',
      scope: 'Statewide (All 35 Districts)',
      district: 'All Districts',
      desc: 'Statewide overview, cross-district comparison & resource allocation.',
      restrictions: 'Administrative decision-support only. No autonomous clinical diagnosis.',
    },
    {
      title: 'DPM Kamrup Metro [DEMO]',
      role: 'district_manager',
      email: 'kamrup.manager.demo@example.org',
      scope: 'District Isolated: Kamrup Metro Only',
      district: 'Kamrup Metro',
      desc: 'District-level monitoring, Dispur youth stress surge alert & camp approval.',
      restrictions: 'Strictly locked to Kamrup Metro. Cross-district queries to Barpeta or others blocked by RBAC.',
    },
    {
      title: 'DPM Barpeta [DEMO]',
      role: 'district_manager',
      email: 'barpeta.manager.demo@example.org',
      scope: 'District Isolated: Barpeta Only',
      district: 'Barpeta',
      desc: 'District-level monitoring, FAAMC capacity strain & Sarbhog outreach.',
      restrictions: 'Strictly locked to Barpeta. Cross-district queries to Kamrup Metro or others blocked by RBAC.',
    },
    {
      title: 'Senior Counsellor [DEMO]',
      role: 'counsellor',
      email: 'counsellor.demo@example.org',
      scope: 'Clinical Referral Coordination',
      district: 'Kamrup Metro (GMCH Unit)',
      desc: 'Referral intake coordination, follow-up logging & clinical triage notes.',
      restrictions: 'Limited to authorised referrals. Cannot modify system settings, ingestion batches or user roles.',
    },
    {
      title: 'Public Health Data Analyst [DEMO]',
      role: 'data_analyst',
      email: 'data.analyst.demo@example.org',
      scope: 'Telemetry & Ingestion Hub',
      district: 'Statewide Ingestion',
      desc: 'Tele-MANAS CSV batch ingestion, validation checks & statistical ML models.',
      restrictions: 'Data analyst scope only. Cannot alter user accounts, security settings or clinical referrals.',
    },
    {
      title: 'System & Security Admin [DEMO]',
      role: 'system_admin',
      email: 'system.admin.demo@example.org',
      scope: 'Governance & Security Administration',
      district: 'Statewide Platform',
      desc: 'User management, append-only security audit trail & model thresholds.',
      restrictions: 'Technical administration only. No access to private clinical consultation notes.',
    },
  ];

  const selectedRoleObj = demoRoles.find((r) => r.email === email) || demoRoles[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f2942] via-[#1e3a5f] to-slate-900 flex flex-col justify-center py-10 sm:px-6 lg:px-8 text-slate-100">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-teal-500/20 border border-teal-400/40 text-teal-300 mb-3 shadow-xl">
          <Activity className="w-9 h-9 animate-pulse" />
        </div>
        <div className="flex items-center justify-center space-x-2 text-teal-400 font-bold tracking-widest text-xs uppercase">
          <span>Jajabor AI, Guwahati</span>
          <span>•</span>
          <span>NESFIC-D-29</span>
        </div>
        <h2 className="mt-1 text-2xl font-extrabold text-white tracking-tight">
          JAJABOR MINDCARE INTELLIGENCE
        </h2>
        <p className="mt-1 text-xs text-slate-300 max-w-sm mx-auto">
          AI-Powered Mental Health Early Identification & Service Planning Platform
        </p>
        <div className="mt-1.5 space-y-0.5">
          <p className="text-[11px] text-teal-400 font-semibold tracking-wide">
            Proposed for: National Health Mission, Assam
          </p>
          <p className="text-[10px] text-slate-300 font-medium">
            Challenge: NESFIC-D-29 | Administrative Demonstration Prototype
          </p>
        </div>
      </div>

      <div className="mt-5 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white/10 backdrop-blur-md py-6 px-4 shadow-2xl rounded-2xl border border-white/10 sm:px-8 text-slate-900">
          {error && (
            <div className="mb-4 bg-rose-500/20 border border-rose-500/40 text-rose-200 px-3 py-2 rounded-lg text-xs flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Demo Login Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.org"
                  className="w-full pl-9 pr-3 py-2 bg-slate-900/60 border border-slate-700 rounded-lg text-white text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 bg-slate-900/60 border border-slate-700 rounded-lg text-white text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 flex items-center justify-center space-x-2 py-2.5 px-4 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-lg transition shadow-lg disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In to Demo Platform'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Credentials Clickers */}
          <div className="mt-5 border-t border-white/10 pt-4">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-teal-300 mb-2">
              Select Demo Role for Instant Evaluation:
            </span>
            <div className="grid grid-cols-2 gap-2 text-left">
              {demoRoles.map((role) => (
                <button
                  key={role.email}
                  type="button"
                  onClick={() => {
                    setEmail(role.email);
                    setPassword('Mindcare@2026');
                  }}
                  className={`p-2 rounded-lg border text-left transition ${
                    email === role.email
                      ? 'bg-teal-500/20 border-teal-400 text-white'
                      : 'bg-slate-900/40 border-slate-700/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="text-[11px] font-bold text-teal-300 truncate">{role.title}</div>
                  <div className="text-[9px] text-slate-400 truncate">{role.email}</div>
                </button>
              ))}
            </div>

            {/* Selected Role Scope & Restrictions Display */}
            {selectedRoleObj && (
              <div className="mt-3 p-2.5 rounded-lg bg-slate-900/80 border border-teal-500/30 text-left text-[11px] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-teal-300">{selectedRoleObj.title}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    selectedRoleObj.role === 'district_manager'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                  }`}>
                    {selectedRoleObj.scope}
                  </span>
                </div>
                <div className="text-slate-300 text-[10.5px]">
                  <span className="text-slate-400 font-semibold">Scope: </span>
                  {selectedRoleObj.desc}
                </div>
                <div className="text-amber-200/90 text-[10px] flex items-start space-x-1 pt-0.5">
                  <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-amber-300">Access Restriction: </strong>
                    {selectedRoleObj.restrictions}
                  </span>
                </div>
              </div>
            )}

            <div className="mt-2.5 text-[10px] text-slate-400 text-center font-mono">
              Default Demonstration Password: <span className="text-teal-300 font-bold">Mindcare@2026</span>
            </div>
          </div>
        </div>
      </div>

      {/* Prototype Disclaimer */}
      <div className="mt-4 sm:mx-auto sm:w-full sm:max-w-md px-4 text-center">
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 px-3.5 py-2 rounded-xl text-xs font-medium">
          “Developed by Jajabor AI, Guwahati, as an independent technology prototype for NESFIC-D-29. Not an official government application.”
        </div>
      </div>

      {/* Privacy, Security & Decision-Support Notice */}
      <div className="mt-4 text-center text-[11px] text-slate-400 max-w-xl mx-auto px-4">
        <p className="font-bold text-teal-300 uppercase tracking-wide mb-1 text-xs">
          PRIVACY, SECURITY & DECISION-SUPPORT NOTICE
        </p>
        <p className="text-slate-300 leading-relaxed">
          “This demonstration platform uses synthetic records. It is designed with privacy-conscious controls and does not perform autonomous clinical diagnosis or replace qualified mental-health professionals.”
        </p>
      </div>
    </div>
  );
};
