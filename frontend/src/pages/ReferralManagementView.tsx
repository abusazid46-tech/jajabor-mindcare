import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  Search,
  Filter,
  Plus,
  RefreshCw,
  Clock,
  ShieldCheck,
  MapPin,
  Calendar,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { ReferralRecord, User } from '../types';
import { api } from '../services/api';

interface ReferralManagementViewProps {
  currentUser: User;
}

export const ReferralManagementView: React.FC<ReferralManagementViewProps> = ({ currentUser }) => {
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 25;

  // Filters
  const [district, setDistrict] = useState<string>(
    currentUser.role === 'district_manager' && currentUser.district ? currentUser.district : ''
  );
  const [referralStatus, setReferralStatus] = useState<string>('');
  const [followUpStatus, setFollowUpStatus] = useState<string>('');

  // Update Status Modal
  const [selectedReferral, setSelectedReferral] = useState<ReferralRecord | null>(null);
  const [newStatus, setNewStatus] = useState<string>('Follow-up Scheduled');
  const [newFollowUpStatus, setNewFollowUpStatus] = useState<string>('In Progress');
  const [notes, setNotes] = useState<string>('');
  const [reviewNotes, setReviewNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  // Create Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRef, setNewRef] = useState({
    pseudonym_id: `PSEUDO-AS-${Math.floor(1000 + Math.random() * 9000)}`,
    district: currentUser.role === 'district_manager' && currentUser.district ? currentUser.district : 'Kamrup Metro',
    block: 'Dispur',
    originating_service: 'Tele-MANAS Helpline',
    destination_facility: 'GMCH Psychiatric Unit',
    service_category: 'Stress & Academic Pressure',
    referral_date: new Date().toISOString().split('T')[0],
    assigned_professional: 'Dr. Debabrat Phukan (GMCH)',
    follow_up_due_date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    consent_recorded: true,
    professional_review_notes: 'Initial administrative triage completed.',
  });

  const fetchReferrals = async () => {
    setLoading(true);
    try {
      const res = await api.getReferrals({
        district: district || undefined,
        referral_status: referralStatus || undefined,
        follow_up_status: followUpStatus || undefined,
      });
      setReferrals(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    fetchReferrals();
  }, [district, referralStatus, followUpStatus]);

  const handleUpdate = async () => {
    if (!selectedReferral) return;
    setSubmitting(true);
    try {
      await api.updateReferral(selectedReferral.id, {
        referral_status: newStatus,
        follow_up_status: newFollowUpStatus,
        follow_up_notes: notes,
        professional_review_notes: reviewNotes,
        last_contact_date: new Date().toISOString().split('T')[0],
      });
      setSelectedReferral(null);
      await fetchReferrals();
    } catch (err: any) {
      alert(`Update error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createReferral(newRef);
      setShowCreateModal(false);
      await fetchReferrals();
    } catch (err: any) {
      alert(`Create error: ${err.message}`);
    }
  };

  const filteredReferrals = referrals.filter(
    (r) =>
      r.referral_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.pseudonym_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.destination_facility.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">
            Module 5: Referral & Follow-Up Coordination
          </span>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <UserCheck className="w-5 h-5 text-teal-600" />
            <span>Demonstration Referral & Follow-Up Management</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pseudonymous referral tracking, telephonic check-in monitoring, and professional review notes.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Demonstration Referral</span>
          </button>

          <button
            onClick={fetchReferrals}
            className="p-2 text-slate-600 hover:text-teal-600 hover:bg-slate-100 rounded-lg transition"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Reconciliation Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500 uppercase">Total Referrals</div>
          <div className="text-lg font-bold text-slate-900">
            {referrals.length} <span className="text-[10px] font-normal text-slate-400">(KM: 86 | BP: 64)</span>
          </div>
        </div>
        <div className="bg-white p-3 rounded-xl border border-emerald-200 shadow-2xs">
          <div className="text-[11px] font-medium text-emerald-700 uppercase">Completed Follow-ups</div>
          <div className="text-lg font-bold text-emerald-700">
            {referrals.filter(r => r.follow_up_status === 'Completed').length}{' '}
            <span className="text-[11px] font-normal text-emerald-600">
              ({referrals.length > 0 ? (referrals.filter(r => r.follow_up_status === 'Completed').length / referrals.length * 100).toFixed(1) : 0}%)
            </span>
          </div>
        </div>
        <div className="bg-white p-3 rounded-xl border border-amber-200 shadow-2xs">
          <div className="text-[11px] font-medium text-amber-700 uppercase">Pending / In Progress</div>
          <div className="text-lg font-bold text-amber-700">
            {referrals.filter(r => r.follow_up_status !== 'Completed').length}{' '}
            <span className="text-[11px] font-normal text-amber-600">
              ({referrals.length > 0 ? (referrals.filter(r => r.follow_up_status !== 'Completed').length / referrals.length * 100).toFixed(1) : 0}%)
            </span>
          </div>
        </div>
        <div className="bg-white p-3 rounded-xl border border-teal-200 shadow-2xs">
          <div className="text-[11px] font-medium text-teal-700 uppercase">Benchmark Target</div>
          <div className="text-lg font-bold text-teal-800">
            80.0% <span className="text-[10px] font-normal text-slate-500">(NHM Goal)</span>
          </div>
        </div>
      </div>

      {/* Privacy Notice Banner */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 flex items-center space-x-2">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>
          <strong>Data Minimisation & DPDPA 2023 Principles:</strong> Administrative views utilize cryptographically pseudonymised IDs (e.g. <code>PSEUDO-AS-XXXX</code>). No identifiable names or phone numbers are exposed in this management console.
        </span>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by Referral Code or Pseudonym ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {currentUser.role !== 'district_manager' && (
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800"
          >
            <option value="">All Districts</option>
            <option value="Kamrup Metro">Kamrup Metro</option>
            <option value="Barpeta">Barpeta</option>
          </select>
        )}

        <select
          value={referralStatus}
          onChange={(e) => setReferralStatus(e.target.value)}
          className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800"
        >
          <option value="">All Referral Statuses</option>
          <option value="New">New</option>
          <option value="Pending Review">Pending Review</option>
          <option value="Referred">Referred</option>
          <option value="Follow-up Scheduled">Follow-up Scheduled</option>
          <option value="Follow-up Completed">Follow-up Completed</option>
          <option value="Closed">Closed</option>
        </select>

        <select
          value={followUpStatus}
          onChange={(e) => setFollowUpStatus(e.target.value)}
          className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800"
        >
          <option value="">All Follow-up Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Overdue">Overdue</option>
        </select>

        <div className="text-xs text-slate-500 font-medium">
          Total: <strong>{filteredReferrals.length}</strong> records
        </div>
      </div>

      {/* Referrals Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Referral Code</th>
                <th className="py-2.5 px-3">Pseudonym ID</th>
                <th className="py-2.5 px-3">Originating Service</th>
                <th className="py-2.5 px-3">Destination Facility</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Assigned Professional</th>
                <th className="py-2.5 px-3">Follow-up Due</th>
                <th className="py-2.5 px-3 text-center">Referral Status</th>
                <th className="py-2.5 px-3 text-center">Follow-up</th>
                <th className="py-2.5 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReferrals.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((ref) => (
                <tr key={ref.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-3 font-mono font-bold text-slate-900">{ref.referral_code}</td>
                  <td className="py-3 px-3 font-mono text-teal-700 font-semibold">{ref.pseudonym_id}</td>
                  <td className="py-3 px-3 text-slate-700">{ref.originating_service}</td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900">{ref.destination_facility}</div>
                    <div className="text-[10px] text-slate-500">{ref.district} - {ref.block}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-700">{ref.service_category}</td>
                  <td className="py-3 px-3 text-slate-700">{ref.assigned_professional}</td>
                  <td className="py-3 px-3 text-slate-700">{ref.follow_up_due_date}</td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        ref.referral_status === 'Follow-up Completed' || ref.referral_status === 'Closed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ref.referral_status === 'New' || ref.referral_status === 'Pending Review'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {ref.referral_status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        ref.follow_up_status === 'Completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ref.follow_up_status === 'Overdue'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {ref.follow_up_status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button
                      onClick={() => {
                        setSelectedReferral(ref);
                        setNewStatus(ref.referral_status);
                        setNewFollowUpStatus(ref.follow_up_status);
                        setNotes(ref.follow_up_notes || '');
                        setReviewNotes(ref.professional_review_notes || '');
                      }}
                      className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded text-[11px] transition"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Functional Pagination Bar */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div>
            Showing <strong>{filteredReferrals.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}</strong> to{' '}
            <strong>{Math.min(currentPage * pageSize, filteredReferrals.length)}</strong> of{' '}
            <strong>{filteredReferrals.length}</strong> records
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1 rounded border border-slate-300 bg-white font-medium hover:bg-slate-100 disabled:opacity-40 transition"
            >
              Previous
            </button>

            {Array.from({ length: Math.max(1, Math.ceil(filteredReferrals.length / pageSize)) }).map((_, idx) => (
              <button
                key={idx + 1}
                onClick={() => setCurrentPage(idx + 1)}
                className={`px-2.5 py-1 rounded border text-xs font-semibold transition ${
                  currentPage === idx + 1
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {idx + 1}
              </button>
            ))}

            <button
              onClick={() =>
                setCurrentPage((p) => Math.min(Math.ceil(filteredReferrals.length / pageSize), p + 1))
              }
              disabled={currentPage === Math.ceil(filteredReferrals.length / pageSize) || filteredReferrals.length === 0}
              className="px-2.5 py-1 rounded border border-slate-300 bg-white font-medium hover:bg-slate-100 disabled:opacity-40 transition"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Update Status Modal */}
      {selectedReferral && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Referral Coordination & Follow-up Log
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Updating record {selectedReferral.referral_code} ({selectedReferral.pseudonym_id}) assigned to {selectedReferral.assigned_professional}.
            </p>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Referral Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
                  >
                    <option value="New">New</option>
                    <option value="Pending Review">Pending Review</option>
                    <option value="Referred">Referred</option>
                    <option value="Follow-up Scheduled">Follow-up Scheduled</option>
                    <option value="Follow-up Completed">Follow-up Completed</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Follow-up Status</label>
                  <select
                    value={newFollowUpStatus}
                    onChange={(e) => setNewFollowUpStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Overdue">Overdue</option>
                    <option value="Discontinued">Discontinued</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Telephonic Follow-up Activity Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record re-contact attempts, adherence checks, or community reach notes..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Healthcare Professional / Clinical Review Notes
                </label>
                <textarea
                  rows={2}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Record authorized counsellor triage review or linkage outcome..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedReferral(null)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUpdate}
                  disabled={submitting}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg font-bold shadow-sm disabled:opacity-50"
                >
                  {submitting ? 'Updating...' : 'Save Follow-up Update'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Referral Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Initiate New Referral Record
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter pseudonymous referral intake details for facility linkage.
            </p>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Pseudonym ID</label>
                  <input
                    type="text"
                    required
                    readOnly
                    value={newRef.pseudonym_id}
                    className="w-full px-3 py-2 bg-slate-100 font-mono border border-slate-300 rounded-lg text-slate-700"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">District</label>
                  <select
                    value={newRef.district}
                    onChange={(e) => setNewRef({ ...newRef, district: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="Kamrup Metro">Kamrup Metro</option>
                    <option value="Barpeta">Barpeta</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Block</label>
                  <input
                    type="text"
                    required
                    value={newRef.block}
                    onChange={(e) => setNewRef({ ...newRef, block: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Originating Service</label>
                  <select
                    value={newRef.originating_service}
                    onChange={(e) => setNewRef({ ...newRef, originating_service: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="Tele-MANAS Helpline">Tele-MANAS Helpline</option>
                    <option value="District Mental Health Program (DMHP)">DMHP Outreach</option>
                    <option value="Outreach Camp">Outreach Camp</option>
                    <option value="PHC Routine Screening">PHC Routine Screening</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Destination Facility</label>
                <input
                  type="text"
                  required
                  value={newRef.destination_facility}
                  onChange={(e) => setNewRef({ ...newRef, destination_facility: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={newRef.service_category}
                    onChange={(e) => setNewRef({ ...newRef, service_category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="Stress & Academic Pressure">Stress & Academic Pressure</option>
                    <option value="General Anxiety & Somatic Concerns">General Anxiety & Somatics</option>
                    <option value="Depressive Mood Symptoms">Depressive Mood Symptoms</option>
                    <option value="Substance Misuse Support">Substance Misuse Support</option>
                    <option value="Family & Relationship Conflict">Family & Relationships</option>
                    <option value="Sleep Disturbance">Sleep Disturbance</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Assigned Counsellor</label>
                  <input
                    type="text"
                    required
                    value={newRef.assigned_professional}
                    onChange={(e) => setNewRef({ ...newRef, assigned_professional: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="consent"
                  checked={newRef.consent_recorded}
                  onChange={(e) => setNewRef({ ...newRef, consent_recorded: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500"
                />
                <label htmlFor="consent" className="text-slate-700 font-medium">
                  DPDPA 2023 Lawful Processing & User Tele-consent Recorded
                </label>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg font-bold shadow-sm"
                >
                  Create Referral Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

