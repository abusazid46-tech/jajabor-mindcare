import {
  AuthResponse,
  DashboardData,
  DistrictComparisonResponse,
  DistrictDetail,
  PatternAlert,
  OutreachCamp,
  PlanningRecommendation,
  ReferralRecord,
  IngestionJob,
  CSVValidationPreviewResponse,
  PaginatedAuditLogResponse,
  SystemSettings,
  AssistantResponse,
  AuditLog,
  User
} from '../types';

const API_BASE = '/api/v1';

function getHeaders(): HeadersInit {
  const token = localStorage.getItem('mindcare_token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export const api = {
  // Auth
  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Login failed' }));
      throw new Error(err.detail || 'Login failed');
    }
    return res.json();
  },

  async getCurrentUser(): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to load profile');
    return res.json();
  },

  // Dashboard
  async getDashboard(params?: {
    district?: string;
    block?: string;
    service_category?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<DashboardData> {
    const query = new URLSearchParams();
    if (params?.district) query.set('district', params.district);
    if (params?.block) query.set('block', params.block);
    if (params?.service_category) query.set('service_category', params.service_category);
    if (params?.start_date) query.set('start_date', params.start_date);
    if (params?.end_date) query.set('end_date', params.end_date);

    const res = await fetch(`${API_BASE}/dashboard/metrics?${query.toString()}`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch dashboard metrics');
    return res.json();
  },

  // Districts
  async getDistricts(): Promise<{ districts: DistrictDetail[]; disclaimer: string }> {
    const res = await fetch(`${API_BASE}/districts/`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch districts');
    return res.json();
  },

  async getDistrictDetail(name: string): Promise<DistrictDetail> {
    const res = await fetch(`${API_BASE}/districts/${encodeURIComponent(name)}`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch district detail');
    return res.json();
  },

  // Alerts
  async getAlerts(params?: { district?: string; severity?: string; review_status?: string }): Promise<PatternAlert[]> {
    const query = new URLSearchParams();
    if (params?.district) query.set('district', params.district);
    if (params?.severity) query.set('severity', params.severity);
    if (params?.review_status) query.set('review_status', params.review_status);

    const res = await fetch(`${API_BASE}/alerts/?${query.toString()}`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch alerts');
    return res.json();
  },

  async runDetection(district?: string): Promise<{ status: string; alerts_generated: number; message: string }> {
    const query = district ? `?district=${encodeURIComponent(district)}` : '';
    const res = await fetch(`${API_BASE}/alerts/run-detection${query}`, {
      method: 'POST',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to run AI anomaly detection');
    return res.json();
  },

  async reviewAlert(alertId: number, review_status: string, review_notes?: string): Promise<PatternAlert> {
    const res = await fetch(`${API_BASE}/alerts/${alertId}/review`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ review_status, review_notes }),
    });
    if (!res.ok) throw new Error('Failed to update alert review status');
    return res.json();
  },

  // Outreach & Recommendations
  async getCamps(params?: { district?: string; status?: string }): Promise<OutreachCamp[]> {
    const query = new URLSearchParams();
    if (params?.district) query.set('district', params.district);
    if (params?.status) query.set('status', params.status);

    const res = await fetch(`${API_BASE}/outreach/camps?${query.toString()}`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch outreach camps');
    return res.json();
  },

  async createCamp(campData: Partial<OutreachCamp>): Promise<OutreachCamp> {
    const res = await fetch(`${API_BASE}/outreach/camps`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(campData),
    });
    if (!res.ok) throw new Error('Failed to create outreach camp');
    return res.json();
  },

  async updateCamp(campId: number, updateData: Partial<OutreachCamp>): Promise<OutreachCamp> {
    const res = await fetch(`${API_BASE}/outreach/camps/${campId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updateData),
    });
    if (!res.ok) throw new Error('Failed to update camp');
    return res.json();
  },

  async getRecommendations(params?: { district?: string; priority?: string }): Promise<PlanningRecommendation[]> {
    const query = new URLSearchParams();
    if (params?.district) query.set('district', params.district);
    if (params?.priority) query.set('priority', params.priority);

    const res = await fetch(`${API_BASE}/outreach/recommendations?${query.toString()}`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch recommendations');
    return res.json();
  },

  async generateRecommendations(district?: string): Promise<{ recommendations_generated: number; message: string }> {
    const query = district ? `?district=${encodeURIComponent(district)}` : '';
    const res = await fetch(`${API_BASE}/outreach/recommendations/generate${query}`, {
      method: 'POST',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to generate recommendations');
    return res.json();
  },

  async actOnRecommendation(recId: number, approval_status: string, action_taken?: string): Promise<PlanningRecommendation> {
    const res = await fetch(`${API_BASE}/outreach/recommendations/${recId}/action`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ approval_status, action_taken }),
    });
    if (!res.ok) throw new Error('Failed to update recommendation');
    return res.json();
  },

  // Referrals
  async getReferrals(params?: { district?: string; block?: string; referral_status?: string; follow_up_status?: string }): Promise<ReferralRecord[]> {
    const query = new URLSearchParams();
    if (params?.district) query.set('district', params.district);
    if (params?.block) query.set('block', params.block);
    if (params?.referral_status) query.set('referral_status', params.referral_status);
    if (params?.follow_up_status) query.set('follow_up_status', params.follow_up_status);

    const res = await fetch(`${API_BASE}/referrals/?${query.toString()}`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch referrals');
    return res.json();
  },

  async createReferral(data: Partial<ReferralRecord>): Promise<ReferralRecord> {
    const res = await fetch(`${API_BASE}/referrals/`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create referral');
    return res.json();
  },

  async updateReferral(refId: number, data: Partial<ReferralRecord>): Promise<ReferralRecord> {
    const res = await fetch(`${API_BASE}/referrals/${refId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update referral');
    return res.json();
  },

  // Ingestion
  async getIngestionJobs(): Promise<IngestionJob[]> {
    const res = await fetch(`${API_BASE}/ingestion/jobs`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch ingestion jobs');
    return res.json();
  },

  async validatePreviewCsv(file: File, customMapping?: string): Promise<CSVValidationPreviewResponse> {
    const token = localStorage.getItem('mindcare_token');
    const formData = new FormData();
    formData.append('file', file);
    if (customMapping) formData.append('custom_mapping', customMapping);

    const headers: HeadersInit = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/ingestion/validate-preview`, {
      method: 'POST',
      headers,
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'CSV Validation failed' }));
      throw new Error(err.detail || 'CSV Validation failed');
    }
    return res.json();
  },

  async uploadCsv(file: File, customMapping?: string): Promise<IngestionJob> {
    const token = localStorage.getItem('mindcare_token');
    const formData = new FormData();
    formData.append('file', file);
    if (customMapping) formData.append('custom_mapping', customMapping);

    const headers: HeadersInit = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/ingestion/upload-csv`, {
      method: 'POST',
      headers,
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Upload failed' }));
      throw new Error(err.detail || 'Upload failed');
    }
    return res.json();
  },

  // AI Assistant
  async getSuggestedQuestions(): Promise<string[]> {
    const res = await fetch(`${API_BASE}/assistant/suggested-questions`, {
      headers: getHeaders(),
    });
    if (!res.ok) return [];
    return res.json();
  },

  async queryAssistant(question: string, district?: string): Promise<AssistantResponse> {
    const res = await fetch(`${API_BASE}/assistant/query`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ question, district }),
    });
    if (!res.ok) throw new Error('Assistant query failed');
    return res.json();
  },

  // Reports
  getExportUrl(format: 'pdf' | 'excel' | 'csv', district?: string): string {
    const token = localStorage.getItem('mindcare_token');
    const query = new URLSearchParams();
    if (district) query.set('district', district);
    return `${API_BASE}/reports/export/${format}?${query.toString()}`;
  },

  // Users & Audit
  async getUsers(): Promise<User[]> {
    const res = await fetch(`${API_BASE}/users/`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch users');
    return res.json();
  },

  async createUser(userData: any): Promise<User> {
    const res = await fetch(`${API_BASE}/users/`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(userData),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to create user' }));
      throw new Error(err.detail || 'Failed to create user');
    }
    return res.json();
  },

  async toggleUserActive(userId: number): Promise<User> {
    const res = await fetch(`${API_BASE}/users/${userId}/toggle-active`, {
      method: 'POST',
      headers: getHeaders(),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to update user status' }));
      throw new Error(err.detail || 'Failed to update user status');
    }
    return res.json();
  },

  async resetUserPassword(userId: number, newPassword: string): Promise<any> {
    const res = await fetch(`${API_BASE}/users/${userId}/reset-password`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ new_password: newPassword }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to reset password' }));
      throw new Error(err.detail || 'Failed to reset password');
    }
    return res.json();
  },

  async getAuditLogs(params?: {
    search?: string;
    action?: string;
    role?: string;
    start_date?: string;
    end_date?: string;
    source_origin?: string;
    page?: number;
    page_size?: number;
  }): Promise<PaginatedAuditLogResponse> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.action) query.set('action', params.action);
    if (params?.role) query.set('role', params.role);
    if (params?.start_date) query.set('start_date', params.start_date);
    if (params?.end_date) query.set('end_date', params.end_date);
    if (params?.source_origin) query.set('source_origin', params.source_origin);
    if (params?.page) query.set('page', params.page.toString());
    if (params?.page_size) query.set('page_size', params.page_size.toString());

    const res = await fetch(`${API_BASE}/audit/?${query.toString()}`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch audit logs');
    return res.json();
  },

  // Settings
  async getSettings(): Promise<SystemSettings> {
    const res = await fetch(`${API_BASE}/settings/`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch settings');
    return res.json();
  },

  async updateSettings(data: Partial<SystemSettings>): Promise<SystemSettings> {
    const res = await fetch(`${API_BASE}/settings/`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to update settings' }));
      throw new Error(err.detail || 'Failed to update settings');
    }
    return res.json();
  },
};

