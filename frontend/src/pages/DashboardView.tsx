import React, { useState, useEffect } from 'react';
import {
  Users,
  PhoneCall,
  UserCheck,
  CalendarCheck,
  AlertTriangle,
  Activity,
  Filter,
  RefreshCw,
  TrendingUp,
  Download,
  ShieldCheck,
  Info
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { DashboardData, User } from '../types';
import { api } from '../services/api';
import { StatCard } from '../components/StatCard';

interface DashboardViewProps {
  currentUser: User;
  onNavigateToTab?: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ currentUser, onNavigateToTab }) => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [district, setDistrict] = useState<string>(
    currentUser.role === 'district_manager' && currentUser.district ? currentUser.district : ''
  );
  const [block, setBlock] = useState<string>('');
  const [serviceCategory, setServiceCategory] = useState<string>('');

  const loadMetrics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getDashboard({
        district: district || undefined,
        block: block || undefined,
        service_category: serviceCategory || undefined,
      });
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();
  }, [district, block, serviceCategory]);

  const categories = [
    'Stress & Academic Pressure',
    'General Anxiety & Somatic Concerns',
    'Depressive Mood Symptoms',
    'Substance Misuse Support',
    'Family & Relationship Conflict',
    'Sleep Disturbance',
  ];

  const blocksByDistrict: Record<string, string[]> = {
    'Kamrup Metro': ['Dispur', 'Guwahati Central', 'Sonapur', 'Chandrapur'],
    'Barpeta': ['Barpeta Town', 'Howly', 'Sarbhog', 'Bajali'],
  };

  const currentBlocks = district ? blocksByDistrict[district] || [] : [];

  return (
    <div className="space-y-6">
      {/* Top Title & Operational Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">
                Demonstration Mental Health Intelligence Hub
              </span>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">
                Synthetic Demo Dataset Connected
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Demonstration Mental Health Intelligence Dashboard
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Decision-support platform for administrative programme planning & early pattern identification.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* District Filter (Locked for District Programme Managers) */}
            {currentUser.role === 'district_manager' && currentUser.district ? (
              <div className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-semibold text-slate-700 border border-slate-200">
                District: <span className="text-teal-700 font-bold">{currentUser.district}</span>
              </div>
            ) : (
              <select
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  setBlock('');
                }}
                className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">All Demonstration Districts (Statewide)</option>
                <option value="Kamrup Metro">Kamrup Metro</option>
                <option value="Barpeta">Barpeta</option>
              </select>
            )}

            {/* Block Filter */}
            {currentBlocks.length > 0 && (
              <select
                value={block}
                onChange={(e) => setBlock(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">All Blocks</option>
                {currentBlocks.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            )}

            {/* Category Filter */}
            <select
              value={serviceCategory}
              onChange={(e) => setServiceCategory(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">All Service Request Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            {/* Refresh */}
            <button
              onClick={loadMetrics}
              disabled={loading}
              className="p-2 text-slate-600 hover:text-teal-600 hover:bg-slate-100 rounded-lg transition"
              title="Refresh Metrics"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Public Health Scientific Clarification Warning */}
        <div className="mt-3 bg-teal-50/70 border border-teal-200/60 rounded-lg p-2.5 flex items-start space-x-2 text-xs text-teal-900">
          <Info className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
          <span>
            <strong>Public Health Context:</strong> Programme contact volume reflects Tele-MANAS/DMHP service interactions, awareness levels, and help-seeking activity. It does <em>not</em> represent population epidemiological prevalence or clinically confirmed illness.
          </span>
        </div>
      </div>

      {loading && !data && (
        <div className="p-12 text-center text-slate-500">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-teal-600 mb-2" />
          <p className="text-sm">Calculating aggregated indicators from database...</p>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl text-xs flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-rose-500" />
          <span>{error}</span>
        </div>
      )}

      {data && (
        <>
          {/* Key Metric Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Programme Records"
              value={data.summary.total_records_analysed.toLocaleString()}
              subtitle="De-identified interaction logs"
              icon={PhoneCall}
              badge="Tele-MANAS/DMHP"
              badgeColor="bg-teal-100 text-teal-800"
            />
            <StatCard
              title="Pending Referrals"
              value={data.summary.pending_referrals}
              subtitle={`${data.summary.completed_referrals} completed`}
              icon={UserCheck}
              badge={data.summary.pending_referrals > 50 ? 'Active Intake' : 'Normal'}
              badgeColor="bg-amber-100 text-amber-800"
              onClick={() => onNavigateToTab?.('referrals')}
            />
            <StatCard
              title="Follow-Up Completion"
              value={`${data.summary.followup_completion_rate}%`}
              subtitle="Re-contact verification"
              icon={Activity}
              trend={{
                value: data.summary.followup_completion_rate < 70 ? 'Decline Alert' : 'Stable',
                isPositive: data.summary.followup_completion_rate >= 70,
              }}
              badge={data.summary.followup_completion_rate < 70 ? 'Review Needed' : 'Target Met'}
              badgeColor={
                data.summary.followup_completion_rate < 70
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-emerald-100 text-emerald-800'
              }
            />
            <StatCard
              title="Counselling Capacity"
              value={`${data.summary.capacity_utilization_rate}%`}
              subtitle={`${data.summary.total_counsellors_active} active counsellors (${data.summary.total_counselling_capacity} cap/mo)`}
              icon={Users}
              badge={data.summary.capacity_utilization_rate > 85 ? 'High Caseload' : 'Optimal'}
              badgeColor={
                data.summary.capacity_utilization_rate > 85
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-teal-100 text-teal-800'
              }
            />
          </div>

          {/* Secondary Quick Action Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigateToTab?.('alerts')}
              className="bg-white rounded-xl border border-rose-200/80 p-3 shadow-sm hover:border-rose-400 transition cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-rose-100 text-rose-700">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-500 font-medium">Active AI Alerts</div>
                  <div className="text-lg font-bold text-slate-900">{data.summary.active_alerts_count} Unreviewed</div>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-rose-600 hover:underline">Inspect →</span>
            </div>

            <div
              onClick={() => onNavigateToTab?.('outreach')}
              className="bg-white rounded-xl border border-amber-200/80 p-3 shadow-sm hover:border-amber-400 transition cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-amber-100 text-amber-800">
                  <CalendarCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-500 font-medium">Pending AI Proposals</div>
                  <div className="text-lg font-bold text-slate-900">{data.summary.pending_recommendations_count} Recommendations</div>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-amber-700 hover:underline">Review →</span>
            </div>

            <div
              onClick={() => onNavigateToTab?.('outreach')}
              className="bg-white rounded-xl border border-teal-200/80 p-3 shadow-sm hover:border-teal-400 transition cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-teal-100 text-teal-800">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-500 font-medium">Outreach Camps & Reach</div>
                  <div className="text-lg font-bold text-slate-900">{data.summary.outreach_camps_completed} Approved / 4 Total ({data.summary.outreach_beneficiaries} Beneficiaries)</div>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-teal-700 hover:underline">Schedule →</span>
            </div>
          </div>

          {/* Charts Row: Longitudinal Trends + Category Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Longitudinal Trend Chart (2 Cols) */}
            <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-teal-600" />
                    <span>Longitudinal Programme Activity & Referral Follow-up (12 Months)</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Monthly service demand versus referrals initiated and verified follow-ups completed.
                  </p>
                </div>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded font-mono">
                  Monthly Aggregations
                </span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.trends} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0d9488" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#0d9488" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="colorFollowups" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284c7" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Area
                      type="monotone"
                      dataKey="requests"
                      name="Service Requests (Calls/Intake)"
                      stroke="#0d9488"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorRequests)"
                    />
                    <Area
                      type="monotone"
                      dataKey="followups_completed"
                      name="Follow-ups Completed"
                      stroke="#0284c7"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorFollowups)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Service Category Distribution */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-1">
                  Broad Service Request Categories
                </h3>
                <p className="text-xs text-slate-500 mb-3">
                  Relative proportion of community help-seeking topics.
                </p>

                <div className="space-y-3">
                  {data.category_distribution.map((cat) => (
                    <div key={cat.category}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700 truncate max-w-[200px]" title={cat.category}>
                          {cat.category}
                        </span>
                        <span className="font-bold text-slate-900">
                          {cat.count} ({cat.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, cat.percentage * 2.2)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
                Identified primary driver: Examination & academic stress among youth (15-24 age group).
              </div>
            </div>
          </div>

          {/* District Comparison Table */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Demonstration District Comparison Matrix
                </h3>
                <p className="text-xs text-slate-500">
                  Cross-district demand, capacity utilization, and referral tracking.
                </p>
              </div>
              <button
                onClick={() => onNavigateToTab?.('reports')}
                className="text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center space-x-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Demo Data</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">District</th>
                    <th className="py-2.5 px-3 text-right">Service Requests</th>
                    <th className="py-2.5 px-3 text-right">Active Counsellors</th>
                    <th className="py-2.5 px-3 text-right">Capacity Utilization</th>
                    <th className="py-2.5 px-3 text-right">Pending Referrals</th>
                    <th className="py-2.5 px-3 text-right">Completed Referrals</th>
                    <th className="py-2.5 px-3 text-right">Follow-up Rate</th>
                    <th className="py-2.5 px-3 text-center">Active Alerts</th>
                    <th className="py-2.5 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.district_comparison.map((d) => (
                    <tr key={d.district} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-3 font-bold text-slate-900">{d.district}</td>
                      <td className="py-3 px-3 text-right font-medium">{d.total_requests}</td>
                      <td className="py-3 px-3 text-right">{d.active_counsellors}</td>
                      <td className="py-3 px-3 text-right">
                        <span
                          className={`font-bold ${
                            d.capacity_utilization > 85 ? 'text-rose-600' : 'text-slate-800'
                          }`}
                        >
                          {d.capacity_utilization}%
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-amber-700">{d.pending_referrals}</td>
                      <td className="py-3 px-3 text-right text-emerald-700 font-medium">{d.completed_referrals}</td>
                      <td className="py-3 px-3 text-right">
                        <span
                          className={`font-semibold ${
                            d.followup_rate < 70 ? 'text-rose-600' : 'text-slate-700'
                          }`}
                        >
                          {d.followup_rate}%
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            d.alerts_count > 0 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {d.alerts_count}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => {
                            setDistrict(d.district);
                            onNavigateToTab?.('districts');
                          }}
                          className="text-teal-600 hover:text-teal-800 font-bold"
                        >
                          Drill Down →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

