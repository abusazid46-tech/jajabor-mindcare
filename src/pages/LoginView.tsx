import React, { useState } from 'react';
import { Activity, Shield, Lock, Mail, ArrowRight, AlertTriangle } from 'lucide-react';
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
      desc: 'Statewide overview, cross-district comparison & resource allocation.',
    },
    {
      title: 'DPM Kamrup Metro [DEMO]',
      role: 'district_manager',
      email: 'kamrup.manager.demo@example.org',
      desc: 'District-level monitoring, Dispur youth stress surge alert & camp approval.',
    },
    {
      title: 'DPM Barpeta [DEMO]',
      role: 'district_manager',
      email: 'barpeta.manager.demo@example.org',
      desc: 'District-level monitoring, FAAMC capacity strain & Sarbhog outreach.',
    },
    {
      title: 'Senior Counsellor [DEMO]',
      role: 'counsellor',
      email: 'counsellor.demo@example.org',
      desc: 'Referral intake coordination, follow-up logging & clinical notes.',
    },
    {
      title: 'Public Health Data Analyst [DEMO]',
      role: 'data_analyst',
      email: 'data.analyst.demo@example.org',
      desc: 'Tele-MANAS CSV batch ingestion, quality checks & analytical models.',
    },
    {
      title: 'System & Security Admin [DEMO]',
      role: 'system_admin',
      email: 'system.admin.demo@example.org',
      desc: 'User management, DPDPA 2023 audit trails & system settings.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f2942] via-[#1e3a5f] to-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-slate-100">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-teal-500/20 border border-teal-400/40 text-teal-300 mb-4 shadow-xl">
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
        <p className="mt-0.5 text-[11px] text-teal-400 font-medium">
          National Health Mission, Assam | Health & Family Welfare Department
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4">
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
                Official Government Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@nhm.assam.gov.in"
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
              <span>{loading ? 'Authenticating...' : 'Sign In to Authorised Platform'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Credentials Clickers */}
          <div className="mt-6 border-t border-white/10 pt-4">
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
            <div className="mt-2 text-[10px] text-slate-400 text-center font-mono">
              Default Demonstration Password: <span className="text-teal-300 font-bold">Mindcare@2026</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center text-[11px] text-slate-400 max-w-xl mx-auto px-4">
        <p className="font-semibold text-slate-300 mb-1">
          DECISION-SUPPORT NOTICE & DPDPA 2023 COMPLIANCE
        </p>
        <p>
          This system is an administrative intelligence and resource-planning platform. It does not perform autonomous clinical diagnoses. All demonstration records are synthetic.
        </p>
      </div>
    </div>
  );
};

