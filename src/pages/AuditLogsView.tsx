import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Filter,
  RefreshCw,
  Clock,
  User,
  Globe,
  FileText,
  Search,
  Calendar,
  Terminal,
  Laptop,
  ArrowLeft,
  ArrowRight,
  Info
} from 'lucide-react';
import { AuditLog, PaginatedAuditLogResponse, User as UserType } from '../types';
import { api } from '../services/api';

interface AuditLogsViewProps {
  currentUser?: UserType;
}

export const AuditLogsView: React.FC<AuditLogsViewProps> = ({ currentUser }) => {
  if (currentUser && currentUser.role !== 'state_admin' && currentUser.role !== 'system_admin') {
    return (
      <div className="bg-amber-50 border border-amber-300 rounded-xl p-8 text-center max-w-2xl mx-auto my-12">
        <ShieldAlert className="w-12 h-12 text-amber-600 mx-auto mb-4" />
        <h3 className="text-base font-bold text-slate-900 mb-2">Access Restricted: Security & Audit Role Required</h3>
        <p className="text-xs text-slate-600 mb-4">
          Governance audit log access is restricted to <strong>State Administrator</strong> and <strong>System Administrator</strong> roles. Your current demonstration role is <strong>{currentUser.role}</strong>.
        </p>
        <p className="text-xs text-slate-500">
          Switch to State Admin or System Admin using the top role switcher to inspect the system audit trail.
        </p>
      </div>
    );
  }

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [originFilter, setOriginFilter] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res: PaginatedAuditLogResponse = await api.getAuditLogs({
        search: search.trim() || undefined,
        action: actionFilter || undefined,
        role: roleFilter || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        source_origin: originFilter || undefined,
        page,
        page_size: pageSize,
      });
      setLogs(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
    } catch (err) {
      console.error('Audit logs fetch failed', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, pageSize, actionFilter, roleFilter, originFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchLogs();
  };

  const handleResetFilters = () => {
    setSearch('');
    setActionFilter('');
    setRoleFilter('');
    setStartDate('');
    setEndDate('');
    setOriginFilter('');
    setPage(1);
  };

  const actions = [
    'LOGIN',
    'FAILED_LOGIN_ATTEMPT',
    'DATASET_IMPORT',
    'REFERRAL_CREATE',
    'REFERRAL_UPDATE',
    'REPORT_EXPORT_PDF',
    'REPORT_EXPORT_EXCEL',
    'REPORT_EXPORT_CSV',
    'RECOMMENDATION_APPROVAL',
    'RECOMMENDATION_DECISION',
    'ALERT_REVIEW',
    'ANOMALY_DETECTION_EXECUTION',
    'USER_CREATE',
    'USER_UPDATE',
    'USER_ACTIVATE',
    'USER_DEACTIVATE',
    'USER_PASSWORD_RESET',
    'SYSTEM_SETTINGS_UPDATE'
  ];

  const roles = [
    { value: 'state_admin', label: 'State Administrator' },
    { value: 'district_manager', label: 'District Programme Manager' },
    { value: 'counsellor', label: 'Counsellor / Clinician' },
    { value: 'data_analyst', label: 'Data Analyst' },
    { value: 'system_admin', label: 'System Administrator' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">
            Governance & Privacy-Conscious Principles
          </span>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-teal-600" />
            <span>Auditable Governance & Security Activity Trail</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Append-only audit trail logging user authentication, data access, referrals, imports, and managerial decisions.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          className="p-2 text-slate-600 hover:text-teal-600 rounded-lg hover:bg-slate-100 transition"
          title="Refresh Audit Records"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Governance Architecture Notice */}
      <div className="bg-slate-900 text-slate-200 rounded-xl p-4 border border-slate-800 shadow-sm flex items-start space-x-3">
        <Info className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
        <div className="text-xs">
          <span className="font-bold text-teal-300 block mb-0.5">
            APPEND-ONLY AUDIT LOG ARCHITECTURE & ORIGIN ISOLATION
          </span>
          This log operates as an append-only relational table. Audit entries cannot be updated, edited, or deleted through any ordinary or administrative user API. Automated test suite executions originating from localhost (127.0.0.1) are clearly distinguished from external network clients for operational transparency.
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          {/* Keyword search */}
          <div className="md:col-span-2 relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search keyword in action, details, user email, or resource ID..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          {/* Action Filter */}
          <div>
            <select
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
            >
              <option value="">All Actions ({total})</option>
              {actions.map((act) => (
                <option key={act} value={act}>{act}</option>
              ))}
            </select>
          </div>

          {/* Role Filter */}
          <div>
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
            >
              <option value="">All Roles</option>
              {roles.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          {/* Date Range Start */}
          <div className="flex items-center space-x-1.5">
            <span className="text-[11px] text-slate-500 whitespace-nowrap">From:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-[11px]"
            />
          </div>

          {/* Date Range End */}
          <div className="flex items-center space-x-1.5">
            <span className="text-[11px] text-slate-500 whitespace-nowrap">To:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-[11px]"
            />
          </div>

          {/* Source Origin Filter */}
          <div>
            <select
              value={originFilter}
              onChange={(e) => {
                setOriginFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
            >
              <option value="">All Client Origins</option>
              <option value="localhost">Localhost Test Agent (127.0.0.1)</option>
              <option value="external">External / Network Client</option>
            </select>
          </div>

          {/* Filter Action Buttons */}
          <div className="flex items-center space-x-2">
            <button
              type="submit"
              className="flex-1 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg transition"
            >
              Apply Filter
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-lg transition"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>Displaying {logs.length} of {total} Total Governance Events</span>
          <span className="text-[11px] font-mono text-slate-500">
            Page {page} of {totalPages}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Timestamp (UTC)</th>
                <th className="py-2.5 px-3">Demonstration Actor</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Action Type</th>
                <th className="py-2.5 px-3">Resource Target</th>
                <th className="py-2.5 px-3">Client Origin & IP</th>
                <th className="py-2.5 px-3">Audited Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {logs.map((log) => {
                const isLocal =
                  !log.ip_address ||
                  log.ip_address === '127.0.0.1' ||
                  log.ip_address === '::1' ||
                  log.ip_address === 'localhost' ||
                  log.ip_address === 'testclient';

                return (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap font-sans text-[11px]">
                      {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800 font-sans truncate max-w-[150px]">
                      {log.user_email}
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                        {log.user_role}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 font-sans">
                      {log.resource_type} {log.resource_id ? `(${log.resource_id})` : ''}
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      {isLocal ? (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                          <Laptop className="w-3 h-3 text-slate-500" />
                          <span>Localhost Test Agent ({log.ip_address || '127.0.0.1'})</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-semibold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-200">
                          <Globe className="w-3 h-3 text-indigo-500" />
                          <span>Network Client ({log.ip_address})</span>
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 font-sans text-[11px] max-w-xs truncate" title={log.details || ''}>
                      {log.details || '—'}
                    </td>
                  </tr>
                );
              })}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 font-sans">
                    No matching audit records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <div className="flex items-center space-x-2">
            <span>Show per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 bg-white border border-slate-300 rounded text-xs"
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>

          <div className="flex items-center space-x-3">
            <span className="font-semibold">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded text-xs font-semibold disabled:opacity-40 flex items-center space-x-1"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Prev</span>
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded text-xs font-semibold disabled:opacity-40 flex items-center space-x-1"
              >
                <span>Next</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
