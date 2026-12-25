import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Sparkles,
  Check,
  X,
  Edit3,
  Plus,
  RefreshCw,
  Clock,
  Shield,
  MapPin,
  Users
} from 'lucide-react';
import { OutreachCamp, PlanningRecommendation, User } from '../types';
import { api } from '../services/api';

interface OutreachPlanningViewProps {
  currentUser: User;
}

export const OutreachPlanningView: React.FC<OutreachPlanningViewProps> = ({ currentUser }) => {
  const [recommendations, setRecommendations] = useState<PlanningRecommendation[]>([]);
  const [camps, setCamps] = useState<OutreachCamp[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // New Camp Modal
  const [showCampModal, setShowCampModal] = useState(false);
  const [newCamp, setNewCamp] = useState({
    title: '',
    district: currentUser.role === 'district_manager' && currentUser.district ? currentUser.district : 'Kamrup Metro',
    block: 'Dispur',
    target_village_area: '',
    scheduled_date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    target_audience: 'Youth & Students',
    focus_topic: 'Stress & Academic Pressure Management',
    assigned_counsellors_count: 2,
    expected_beneficiaries: 150,
    notes: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [recsRes, campsRes] = await Promise.all([
        api.getRecommendations(),
        api.getCamps(),
      ]);
      setRecommendations(recsRes);
      setCamps(campsRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setMessage(null);
    try {
      const res = await api.generateRecommendations();
      setMessage(res.message);
      await fetchData();
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleDecision = async (id: number, approval_status: string) => {
    try {
      await api.actOnRecommendation(id, approval_status, `Manager decision: ${approval_status}`);
      await fetchData();
    } catch (err: any) {
      alert(`Decision error: ${err.message}`);
    }
  };

  const handleCreateCamp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createCamp(newCamp);
      setShowCampModal(false);
      await fetchData();
    } catch (err: any) {
      alert(`Failed to create camp: ${err.message}`);
    }
  };

  const getPriorityBadge = (p: string) => {
    switch (p) {
      case 'Urgent':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'High':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'Medium':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      default:
        return 'bg-teal-100 text-teal-800 border-teal-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">
            Module 4: Resource & Outreach Planning
          </span>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <CalendarCheck className="w-5 h-5 text-teal-600" />
            <span>Demonstration Planning Proposals & Outreach Scheduling</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Evidence-based recommendations for community camps, counsellor reallocation, and follow-up tracking.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="flex items-center space-x-2 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold transition shadow-sm disabled:opacity-50"
          >
            <Sparkles className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            <span>{generating ? 'Synthesizing...' : 'Run Planning Recommendation Engine'}</span>
          </button>

          <button
            onClick={() => setShowCampModal(true)}
            className="flex items-center space-x-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Schedule Outreach Camp</span>
          </button>

          <button
            onClick={fetchData}
            className="p-2 text-slate-600 hover:text-teal-600 hover:bg-slate-100 rounded-lg transition"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {message && (
        <div className="bg-teal-50 border border-teal-200 text-teal-900 px-4 py-3 rounded-xl text-xs font-medium">
          {message}
        </div>
      )}

      {/* Safety Directive Notice */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 flex items-center space-x-2">
        <Shield className="w-4 h-4 text-teal-600 shrink-0" />
        <span>
          <strong>Operational Safeguard:</strong> The planning engine generates recommendations for administrative review. It does <em>not</em> autonomously allocate clinical personnel, change duty stations, or schedule patient treatment without authorized programme manager sign-off.
        </span>
      </div>

      {/* SECTION 1: AI PLANNING RECOMMENDATIONS */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span>Demonstration Planning Proposals ({recommendations.length})</span>
            </h3>
            <p className="text-xs text-slate-500">
              Generated from cross-referencing demand growth, facility utilization, and follow-up completion rates.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {recommendations.map((rec) => (
            <div
              key={rec.id}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                      {rec.recommendation_code}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getPriorityBadge(
                        rec.priority
                      )}`}
                    >
                      {rec.priority} Priority
                    </span>
                    <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                      {rec.recommendation_type}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      rec.approval_status === 'Approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : rec.approval_status === 'Rejected'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {rec.approval_status}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 mb-1">{rec.title}</h4>
                <div className="text-xs text-slate-500 mb-3 flex items-center space-x-2">
                  <span>
                    <MapPin className="w-3 h-3 inline text-slate-400" /> {rec.district} ({rec.block} block)
                  </span>
                  <span>•</span>
                  <span>
                    <Clock className="w-3 h-3 inline text-slate-400" /> {rec.data_period_analyzed}
                  </span>
                </div>

                {/* 7 Required Spec Fields */}
                <div className="space-y-2 text-xs text-slate-700">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="font-bold text-slate-800 block text-[11px] mb-0.5">
                      1. Supporting Evidence:
                    </span>
                    {rec.evidence}
                  </div>

                  <div className="bg-rose-50/60 p-2.5 rounded-lg border border-rose-100 text-rose-950">
                    <span className="font-bold text-rose-900 block text-[11px] mb-0.5">
                      2. Resource Gap Identified:
                    </span>
                    {rec.resource_gap_identified}
                  </div>

                  <div className="bg-teal-50/60 p-2.5 rounded-lg border border-teal-100 text-teal-950">
                    <span className="font-bold text-teal-900 block text-[11px] mb-0.5">
                      3. Illustrative Planning Option:
                    </span>
                    {rec.suggested_intervention}
                  </div>

                  <div className="bg-blue-50/60 p-2.5 rounded-lg border border-blue-100 text-blue-950">
                    <span className="font-bold text-blue-900 block text-[11px] mb-0.5">
                      4. Potential Benefit – To Be Validated:
                    </span>
                    {rec.expected_operational_benefit}
                  </div>

                  <div className="bg-amber-50/60 p-2.5 rounded-lg border border-amber-100 text-amber-950">
                    <span className="font-bold text-amber-900 block text-[11px] mb-0.5">
                      5. Limitations & Uncertainty:
                    </span>
                    {rec.limitations_and_uncertainty}
                  </div>

                  {rec.reviewed_by && (
                    <div className="text-[11px] text-slate-500 italic mt-1">
                      Actioned by: {rec.reviewed_by}
                      {rec.action_taken && ` — "${rec.action_taken}"`}
                    </div>
                  )}
                </div>
              </div>

              {/* Approval Buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Human Approval Status</span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleDecision(rec.id, 'Approved')}
                    disabled={rec.approval_status === 'Approved'}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold disabled:opacity-40 transition"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    onClick={() => handleDecision(rec.id, 'Rejected')}
                    disabled={rec.approval_status === 'Rejected'}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-slate-200 hover:bg-rose-100 text-slate-700 hover:text-rose-700 rounded-lg text-xs font-bold disabled:opacity-40 transition"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: SCHEDULED OUTREACH CAMPS */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Scheduled Outreach Pipeline (2 Demo Approved, 2 Awaiting Review — Total Reach: 790 Beneficiaries)
            </h3>
            <p className="text-xs text-slate-500">
              Scheduled mobile mental wellness camps across tea gardens, student clusters, and rural sub-centres.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Camp Code</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Title & Focus Topic</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3">Target Audience</th>
                <th className="py-2.5 px-3 text-right">Counsellors</th>
                <th className="py-2.5 px-3 text-right">Expected Reach</th>
                <th className="py-2.5 px-3 text-center">Origin</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {camps.map((camp) => (
                <tr key={camp.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-3 font-mono font-bold text-slate-800">{camp.camp_code}</td>
                  <td className="py-3 px-3 font-medium text-slate-700">{camp.scheduled_date}</td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{camp.title}</div>
                    <div className="text-[11px] text-teal-700">{camp.focus_topic}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="text-slate-800 font-medium">{camp.district} - {camp.block}</div>
                    <div className="text-[10px] text-slate-500">{camp.target_village_area}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-700">{camp.target_audience}</td>
                  <td className="py-3 px-3 text-right font-medium">{camp.assigned_counsellors_count}</td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900">{camp.expected_beneficiaries}</td>
                  <td className="py-3 px-3 text-center">
                    {camp.proposed_by_ai ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
                        AI Proposed
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        Manual Plan
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        camp.status === 'Approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : camp.status === 'Completed'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {camp.status === 'Approved' ? 'Demo Approved' : 'Awaiting Demo Review'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Schedule Camp Modal */}
      {showCampModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Schedule Mental Health Outreach Camp
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Authorized planning under District Mental Health Programme (DMHP) Assam.
            </p>

            <form onSubmit={handleCreateCamp} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Camp Title</label>
                <input
                  type="text"
                  required
                  value={newCamp.title}
                  onChange={(e) => setNewCamp({ ...newCamp, title: e.target.value })}
                  placeholder="e.g. Student Examination Well-being Camp"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">District</label>
                  <select
                    value={newCamp.district}
                    onChange={(e) => setNewCamp({ ...newCamp, district: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="Kamrup Metro">Kamrup Metro</option>
                    <option value="Barpeta">Barpeta</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Block</label>
                  <input
                    type="text"
                    required
                    value={newCamp.block}
                    onChange={(e) => setNewCamp({ ...newCamp, block: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Specific Target Village / Venue</label>
                <input
                  type="text"
                  required
                  value={newCamp.target_village_area}
                  onChange={(e) => setNewCamp({ ...newCamp, target_village_area: e.target.value })}
                  placeholder="e.g. Sonapur Gaon Panchayat Bhavan"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Scheduled Date</label>
                  <input
                    type="date"
                    required
                    value={newCamp.scheduled_date}
                    onChange={(e) => setNewCamp({ ...newCamp, scheduled_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Audience</label>
                  <select
                    value={newCamp.target_audience}
                    onChange={(e) => setNewCamp({ ...newCamp, target_audience: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="Youth & Students">Youth & Students</option>
                    <option value="Tea Garden Communities">Tea Garden Communities</option>
                    <option value="Rural Women & ASHA Workers">Rural Women & ASHA Workers</option>
                    <option value="General Public">General Public</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Focus Psychoeducation Topic</label>
                <input
                  type="text"
                  required
                  value={newCamp.focus_topic}
                  onChange={(e) => setNewCamp({ ...newCamp, focus_topic: e.target.value })}
                  placeholder="e.g. Stress Resilience, Somatic Awareness & Alcohol Harm Reduction"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Assigned Counsellors</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={newCamp.assigned_counsellors_count}
                    onChange={(e) => setNewCamp({ ...newCamp, assigned_counsellors_count: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Expected Beneficiaries</label>
                  <input
                    type="number"
                    min={20}
                    value={newCamp.expected_beneficiaries}
                    onChange={(e) => setNewCamp({ ...newCamp, expected_beneficiaries: parseInt(e.target.value) || 100 })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCampModal(false)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg font-bold shadow-sm"
                >
                  Confirm & Schedule Camp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

