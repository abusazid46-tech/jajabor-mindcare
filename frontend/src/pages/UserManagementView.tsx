import React, { useState, useEffect } from 'react';
import { Users, Plus, Shield, MapPin, CheckCircle, AlertCircle, RefreshCw, KeyRound, UserX, UserCheck, Info } from 'lucide-react';
import { User } from '../types';
import { api } from '../services/api';

interface UserManagementViewProps {
  currentUser: User;
}

export const UserManagementView: React.FC<UserManagementViewProps> = ({ currentUser }) => {
  if (currentUser.role !== 'state_admin' && currentUser.role !== 'system_admin') {
    return (
      <div className="bg-amber-50 border border-amber-300 rounded-xl p-8 text-center max-w-2xl mx-auto my-12">
        <Shield className="w-12 h-12 text-amber-600 mx-auto mb-4" />
        <h3 className="text-base font-bold text-slate-900 mb-2">Access Restricted: Administrative Role Required</h3>
        <p className="text-xs text-slate-600 mb-4">
          User Management and access credential administration is restricted to <strong>State Administrator</strong> and <strong>System Administrator</strong> roles. Your current demonstration role is <strong>{currentUser.role}</strong>.
        </p>
        <p className="text-xs text-slate-500">
          Switch to State Admin or System Admin using the top role switcher to evaluate user management features.
        </p>
      </div>
    );
  }

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [resetModalUser, setResetModalUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);

  const [newUser, setNewUser] = useState({
    email: '',
    full_name: '',
    role: 'district_manager',
    district: 'Kamrup Metro',
    password: '',
    is_active: true,
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.getUsers();
      setUsers(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createUser({
        ...newUser,
        district: newUser.role === 'district_manager' ? newUser.district : null,
      });
      setShowCreateModal(false);
      setNewUser({
        email: '',
        full_name: '',
        role: 'district_manager',
        district: 'Kamrup Metro',
        password: '',
        is_active: true,
      });
      await fetchUsers();
    } catch (err: any) {
      alert(`User creation failed: ${err.message}`);
    }
  };

  const handleToggleActive = async (user: User) => {
    if (user.id === currentUser.id) {
      alert("You cannot deactivate your own active session.");
      return;
    }
    try {
      await api.toggleUserActive(user.id);
      await fetchUsers();
    } catch (err: any) {
      alert(`Status update failed: ${err.message}`);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetModalUser) return;
    setResetSuccess(null);
    setResetError(null);

    try {
      await api.resetUserPassword(resetModalUser.id, newPassword);
      setResetSuccess(`Password for ${resetModalUser.email} has been successfully reset.`);
      setTimeout(() => {
        setResetModalUser(null);
        setNewPassword('');
        setResetSuccess(null);
      }, 2000);
    } catch (err: any) {
      setResetError(err.message || 'Password reset failed.');
    }
  };

  const roleLabels: Record<string, string> = {
    state_admin: 'State Administrator',
    district_manager: 'District Programme Manager',
    counsellor: 'Healthcare Professional / Counsellor',
    data_analyst: 'Data Analyst',
    system_admin: 'System Administrator',
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">
            Module 9: Access Control & Governance
          </span>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <Users className="w-5 h-5 text-teal-600" />
            <span>Demonstration User Management & Role-Based Access Control</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage authorized demonstration accounts, enforce district boundaries, toggle active status, and reset passwords.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Demonstration User</span>
          </button>
          <button
            onClick={fetchUsers}
            className="p-2 text-slate-600 hover:text-teal-600 rounded-lg hover:bg-slate-100"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Demonstration Accounts Notice Banner */}
      <div className="bg-slate-900 text-slate-200 rounded-xl p-4 border border-slate-800 shadow-sm flex items-start space-x-3">
        <Info className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
        <div className="text-xs">
          <span className="font-bold text-teal-300 block mb-0.5">
            FICTIONAL DEMONSTRATION IDENTITIES NOTICE
          </span>
          All listed accounts are strictly fictional demonstration users created for testing NESFIC-D-29 decision-support workflows. They do not represent real government officers, clinical practitioners, or active government mailboxes. Role permissions and cross-district boundary isolation remain cryptographically enforced server-side.
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Demonstration Identity</th>
                <th className="py-2.5 px-3">Demo Login Email</th>
                <th className="py-2.5 px-3">Assigned Role</th>
                <th className="py-2.5 px-3">District Scope</th>
                <th className="py-2.5 px-3 text-center">Account Status</th>
                <th className="py-2.5 px-3 text-center">Classification</th>
                <th className="py-2.5 px-3 text-right">Administrative Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-3 font-bold text-slate-900">{u.full_name}</td>
                  <td className="py-3 px-3 font-mono text-slate-700">{u.email}</td>
                  <td className="py-3 px-3">
                    <span className="font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                      {roleLabels[u.role] || u.role}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-700 font-medium">
                    {u.district ? (
                      <span className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3 text-amber-500" />
                        <span>{u.district}</span>
                      </span>
                    ) : (
                      <span className="text-slate-400">Statewide (All Pilot Districts)</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        u.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="text-[9px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200 font-mono">
                      DEMO ACCOUNT
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleToggleActive(u)}
                        disabled={u.id === currentUser.id}
                        className={`px-2 py-1 rounded text-[11px] font-semibold transition flex items-center space-x-1 ${
                          u.is_active
                            ? 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                        } disabled:opacity-40`}
                        title={u.is_active ? 'Deactivate account' : 'Reactivate account'}
                      >
                        {u.is_active ? <UserX className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                        <span>{u.is_active ? 'Deactivate' : 'Activate'}</span>
                      </button>

                      <button
                        onClick={() => {
                          setResetModalUser(u);
                          setNewPassword('');
                          setResetSuccess(null);
                          setResetError(null);
                        }}
                        className="px-2 py-1 rounded text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center space-x-1"
                        title="Reset Account Password"
                      >
                        <KeyRound className="w-3 h-3 text-slate-500" />
                        <span>Reset Pwd</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reset Password Modal */}
      {resetModalUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center space-x-2 text-teal-700 font-bold text-sm mb-1">
              <KeyRound className="w-4 h-4" />
              <span>Reset Password: {resetModalUser.full_name}</span>
            </div>
            <p className="text-xs text-slate-500 mb-4 font-mono">
              {resetModalUser.email}
            </p>

            {resetSuccess && (
              <div className="mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800 p-2.5 rounded-lg text-xs font-semibold">
                {resetSuccess}
              </div>
            )}
            {resetError && (
              <div className="mb-3 bg-rose-50 border border-rose-200 text-rose-800 p-2.5 rounded-lg text-xs font-semibold">
                {resetError}
              </div>
            )}

            <form onSubmit={handleResetPasswordSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 characters (e.g. Mindcare@2026)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg transition"
                >
                  Save New Password
                </button>
                <button
                  type="button"
                  onClick={() => setResetModalUser(null)}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Add Demonstration User [DEMO ACCOUNT]
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Credentials will be cryptographically hashed (bcrypt) and granted RBAC scope.
            </p>

            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Fictional Name & Title</label>
                <input
                  type="text"
                  required
                  value={newUser.full_name}
                  onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                  placeholder="e.g. Demo Lead (Dr. S. Barua - Demo)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Demonstration Email</label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="user.demo@example.org"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">System Role</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
                >
                  <option value="state_admin">State Administrator (Statewide View)</option>
                  <option value="district_manager">District Programme Manager</option>
                  <option value="counsellor">Healthcare Professional / Counsellor</option>
                  <option value="data_analyst">Data Analyst</option>
                  <option value="system_admin">System Administrator</option>
                </select>
              </div>

              {newUser.role === 'district_manager' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Assigned District Boundary</label>
                  <select
                    value={newUser.district}
                    onChange={(e) => setNewUser({ ...newUser, district: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
                  >
                    <option value="Kamrup Metro">Kamrup Metro</option>
                    <option value="Barpeta">Barpeta</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="active-check"
                  checked={newUser.is_active}
                  onChange={(e) => setNewUser({ ...newUser, is_active: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500"
                />
                <label htmlFor="active-check" className="text-slate-700 font-medium">
                  Account Active Upon Creation
                </label>
              </div>

              <div className="flex space-x-2 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg transition"
                >
                  Create Demo Account
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
