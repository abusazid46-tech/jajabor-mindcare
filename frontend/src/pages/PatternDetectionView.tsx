import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Play,
  CheckCircle,
  Clock,
  Filter,
  ShieldAlert,
  HelpCircle,
  RefreshCw,
  FileText,
  Search
} from 'lucide-react';
import { PatternAlert, User } from '../types';
import { api } from '../services/api';

interface PatternDetectionViewProps {
  currentUser: User;
}

export const PatternDetectionView: React.FC<PatternDetectionViewProps> = ({ currentUser }) => {
  const [alerts, setAlerts] = useState<PatternAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningModel, setRunningModel] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Filters
  const [district, setDistrict] = useState<string>(
    currentUser.role === 'district_manager' && currentUser.district ? currentUser.district : ''
  );
  const [severity, setSeverity] = useState<string>('');
  const [reviewStatus, setReviewStatus] = useState<string>('');

  // Review Modal state
  const [selectedAlert, setSelectedAlert] = useState<PatternAlert | null>(null);
  const [reviewAction, setReviewAction] = useState<string>('Acknowledged');
  const [reviewNotes, setReviewNotes] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const res = await api.getAlerts({
        district: district || undefined,
        severity: severity || undefined,
        review_status: reviewStatus || undefined,
      });
      setAlerts(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [district, severity, reviewStatus]);

  const handleRunDetection = async () => {
    setRunningModel(true);
    setNotification(null);
    try {
      const res = await api.runDetection(district || undefined);
      setNotification(`AI Anomaly Engine Run: ${res.message}`);
      await fetchAlerts();
    } catch (err: any) {
      setNotification(`Engine error: ${err.message}`);
    } finally {
      setRunningModel(false);
    }
  };

  const handleSaveReview = async () => {
    if (!selectedAlert) return;
    setSubmittingReview(true);
    try {
      await api.reviewAlert(selectedAlert.id, reviewAction, reviewNotes);
      setSelectedAlert(null);
      setReviewNotes('');
      await fetchAlerts();
    } catch (err: any) {
      alert(`Error updating review: ${err.message}`);
    } finally {
      setSubmittingReview(false);
    }
  };

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'Critical':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'High':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'Medium':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      default:
        return 'bg-teal-100 text-teal-800 border-teal-300';
    }
  };

  const getStatusBadge = (st: string) => {
    switch (st) {
      case 'Pending Review':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Acknowledged':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Under Investigation':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Resolved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & AI Engine Trigger */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">
            Module 2: AI Analytics Engine
          </span>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <span>AI-Assisted Programme Pattern Detection</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Z-score moving averages, Isolation Forest anomalies, and longitudinal service demand deviation alerts.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleRunDetection}
            disabled={runningModel}
            className="flex items-center space-x-2 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition shadow-sm disabled:opacity-50"
          >
            <Play className={`w-3.5 h-3.5 ${runningModel ? 'animate-spin' : ''}`} />
            <span>{runningModel ? 'Executing Models...' : 'Run Demonstration Analysis'}</span>
          </button>

          <button
            onClick={fetchAlerts}
            className="p-2 text-slate-600 hover:text-teal-600 hover:bg-slate-100 rounded-lg transition"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {notification && (
        <div className="bg-teal-50 border border-teal-200 text-teal-900 px-4 py-3 rounded-xl text-xs font-medium flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 text-teal-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Reconciled Alert Status KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500 uppercase">Registered Alerts</div>
          <div className="text-lg font-bold text-slate-900">{alerts.length} Total</div>
        </div>
        <div className="bg-white p-3 rounded-xl border border-rose-200 shadow-2xs">
          <div className="text-[11px] font-medium text-rose-600 uppercase">Active Alerts</div>
          <div className="text-lg font-bold text-rose-700">
            {alerts.filter(a => a.review_status === 'Pending Review' || a.review_status === 'Under Investigation').length}
          </div>
        </div>
        <div className="bg-white p-3 rounded-xl border border-amber-200 shadow-2xs">
          <div className="text-[11px] font-medium text-amber-600 uppercase">Awaiting Review</div>
          <div className="text-lg font-bold text-amber-700">
            {alerts.filter(a => a.review_status === 'Pending Review').length}
          </div>
        </div>
        <div className="bg-white p-3 rounded-xl border border-blue-200 shadow-2xs">
          <div className="text-[11px] font-medium text-blue-600 uppercase">Investigating</div>
          <div className="text-lg font-bold text-blue-700">
            {alerts.filter(a => a.review_status === 'Under Investigation').length}
          </div>
        </div>
        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-600 uppercase">Acknowledged</div>
          <div className="text-lg font-bold text-slate-800">
            {alerts.filter(a => a.review_status === 'Acknowledged').length}
          </div>
        </div>
      </div>

      {/* Safety Boundary Callout */}
      <div className="bg-slate-900 text-slate-200 rounded-xl p-4 border border-slate-800 shadow-sm flex items-start space-x-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs">
          <span className="font-bold text-amber-300 block mb-0.5">
            GOVERNANCE AND ETHICAL SAFETY DIRECTIVE
          </span>
          This engine detects aggregated public-health telemetry patterns (call surges, staffing shortages, follow-up drops). It does <strong>not</strong> infer individual mental health diagnoses or classify persons as mentally ill. All patient evaluations remain strictly under authorised clinical supervision.
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm flex flex-wrap items-center gap-3">
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-700">
          <Filter className="w-4 h-4 text-slate-400" />
          <span>Filter Alerts:</span>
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
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800"
        >
          <option value="">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={reviewStatus}
          onChange={(e) => setReviewStatus(e.target.value)}
          className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800"
        >
          <option value="">All Review Statuses</option>
          <option value="Pending Review">Pending Review</option>
          <option value="Acknowledged">Acknowledged</option>
          <option value="Under Investigation">Under Investigation</option>
          <option value="Resolved">Resolved</option>
          <option value="Dismissed">Dismissed</option>
        </select>

        <div className="ml-auto text-xs text-slate-500 font-medium">
          Showing <strong>{alerts.length}</strong> alerts
        </div>
      </div>

      {/* Alerts Grid */}
      {loading && alerts.length === 0 ? (
        <div className="p-12 text-center text-slate-500">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-teal-600 mb-2" />
          <p className="text-sm">Loading pattern alerts...</p>
        </div>
      ) : alerts.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
          <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
          <h4 className="text-base font-bold text-slate-800">No Active Anomalies Identified</h4>
          <p className="text-xs text-slate-500 mt-1">
            Current service demand and follow-up metrics remain within baseline standard deviations.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                      {alert.alert_code}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getSeverityBadge(
                        alert.severity
                      )}`}
                    >
                      {alert.severity}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(
                      alert.review_status
                    )}`}
                  >
                    {alert.review_status}
                  </span>
                </div>

                <div className="flex items-baseline justify-between mb-1">
                  <h4 className="text-sm font-bold text-slate-900">{alert.metric_name}</h4>
                  <span
                    className={`text-xs font-extrabold ${
                      alert.magnitude_of_change > 0 ? 'text-rose-600' : 'text-amber-600'
                    }`}
                  >
                    {alert.magnitude_of_change > 0 ? `+${alert.magnitude_of_change}%` : `${alert.magnitude_of_change}%`}
                  </span>
                </div>

                <div className="text-xs text-slate-500 mb-3 flex items-center space-x-2">
                  <span>
                    <strong>Location:</strong> {alert.district} ({alert.block} block)
                  </span>
                  <span>•</span>
                  <span>
                    <strong>Period:</strong> {alert.period_start} to {alert.period_end}
                  </span>
                </div>

                {/* Evidence Metrics Table */}
                <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200 text-xs mb-3 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase">Observed</span>
                    <span className="font-bold text-slate-900">{alert.observed_value}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase">Baseline (6mo)</span>
                    <span className="font-semibold text-slate-700">{alert.baseline_value}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase">Anomaly Score</span>
                    <span className="font-bold text-rose-600">{alert.anomaly_score}σ</span>
                  </div>
                </div>

                {/* Explainable Reasoning */}
                <div className="mb-3 text-xs text-slate-700 bg-slate-50/60 p-2.5 rounded-lg border border-slate-100">
                  <span className="font-bold text-slate-800 block text-[11px] mb-0.5">
                    Model Reasoning & Explainability:
                  </span>
                  {alert.explanation}
                </div>

                {/* Suggested Action */}
                <div className="text-xs text-teal-900 bg-teal-50/60 p-2.5 rounded-lg border border-teal-100 mb-2">
                  <span className="font-bold text-teal-800 block text-[11px] mb-0.5">
                    Suggested Administrative Intervention:
                  </span>
                  {alert.suggested_action}
                </div>

                {alert.reviewed_by && (
                  <div className="text-[11px] text-slate-500 italic mt-2">
                    Reviewed by {alert.reviewed_by}
                    {alert.review_notes && ` — Note: "${alert.review_notes}"`}
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-400 font-mono">
                  Engine: {alert.model_used}
                </span>
                <button
                  onClick={() => {
                    setSelectedAlert(alert);
                    setReviewAction(alert.review_status);
                    setReviewNotes(alert.review_notes || '');
                  }}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition"
                >
                  Update Review Status
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Authorised Alert Review
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Recording human governance decision for {selectedAlert.alert_code} ({selectedAlert.district} - {selectedAlert.block})
            </p>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Updated Review Status
                </label>
                <select
                  value={reviewAction}
                  onChange={(e) => setReviewAction(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
                >
                  <option value="Acknowledged">Acknowledged (Noted by Manager)</option>
                  <option value="Under Investigation">Under Investigation (Verifying with Field Staff)</option>
                  <option value="Resolved">Resolved (Action Taken / Camp Scheduled)</option>
                  <option value="Dismissed">Dismissed (Transient Statistical Fluctuation)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Managerial / Supervisory Notes
                </label>
                <textarea
                  rows={3}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Record administrative observations, actions assigned to DMHP team, or outreach decisions..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedAlert(null)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveReview}
                  disabled={submittingReview}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg font-bold shadow-sm disabled:opacity-50"
                >
                  {submittingReview ? 'Recording...' : 'Save Audit Decision'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

