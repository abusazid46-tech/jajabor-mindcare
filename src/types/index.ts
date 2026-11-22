export type UserRole =
  | 'state_admin'
  | 'district_manager'
  | 'counsellor'
  | 'data_analyst'
  | 'system_admin';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  district: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface DashboardSummary {
  total_records_analysed: number;
  counselling_requests: number;
  pending_referrals: number;
  completed_referrals: number;
  followup_completion_rate: number;
  total_counsellors_active: number;
  total_counselling_capacity: number;
  capacity_utilization_rate: number;
  outreach_camps_completed: number;
  outreach_beneficiaries: number;
  active_alerts_count: number;
  pending_recommendations_count: number;
}

export interface TrendPoint {
  period: string;
  requests: number;
  referrals_initiated: number;
  referrals_completed: number;
  followups_completed: number;
  active_counsellors: number;
}

export interface CategoryDistribution {
  category: string;
  count: number;
  percentage: number;
}

export interface DistrictSummary {
  district: string;
  total_requests: number;
  active_counsellors: number;
  capacity_utilization: number;
  pending_referrals: number;
  completed_referrals: number;
  followup_rate: number;
  alerts_count: number;
}

export interface DashboardData {
  summary: DashboardSummary;
  trends: TrendPoint[];
  category_distribution: CategoryDistribution[];
  district_comparison: DistrictSummary[];
  disclaimer: string;
}

export interface BlockDetail {
  block: string;
  service_requests: number;
  active_counsellors: number;
  capacity_utilization: number;
  camps_held: number;
  pending_referrals: number;
  followup_completion_rate: number;
  status: string;
}

export interface DistrictDetail {
  district: string;
  total_requests: number;
  counselling_capacity: number;
  active_counsellors: number;
  utilization_rate: number;
  referral_completion_rate: number;
  followup_completion_rate: number;
  outreach_camps_count: number;
  outreach_reach_count: number;
  risk_level: string;
  blocks: BlockDetail[];
}

export interface DistrictComparisonResponse {
  districts: DistrictDetail[];
  disclaimer: string;
}

export interface PatternAlert {
  id: number;
  alert_code: string;
  district: string;
  block: string;
  period_start: string;
  period_end: string;
  metric_name: string;
  observed_value: number;
  baseline_value: number;
  magnitude_of_change: number;
  anomaly_score: number;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  model_used: string;
  explanation: string;
  suggested_action: string;
  review_status: 'Pending Review' | 'Acknowledged' | 'Under Investigation' | 'Resolved' | 'Dismissed';
  reviewed_by: string | null;
  review_notes: string | null;
  created_at: string;
}

export interface OutreachCamp {
  id: number;
  camp_code: string;
  title: string;
  district: string;
  block: string;
  target_village_area: string;
  scheduled_date: string;
  target_audience: string;
  focus_topic: string;
  status: 'Planned' | 'Approved' | 'Completed' | 'Cancelled' | 'Rescheduled';
  assigned_counsellors_count: number;
  expected_beneficiaries: number;
  actual_beneficiaries: number;
  proposed_by_ai: boolean;
  approval_status: 'Draft' | 'Pending Approval' | 'Approved' | 'Rejected' | 'Modified';
  approved_by: string | null;
  notes: string | null;
  created_at: string;
}

export interface PlanningRecommendation {
  id: number;
  recommendation_code: string;
  district: string;
  block: string;
  recommendation_type: string;
  title: string;
  evidence: string;
  data_period_analyzed: string;
  resource_gap_identified: string;
  suggested_intervention: string;
  expected_operational_benefit: string;
  limitations_and_uncertainty: string;
  priority: 'Urgent' | 'High' | 'Medium' | 'Low';
  approval_status: 'Pending Approval' | 'Approved' | 'Rejected' | 'Modified';
  action_taken: string | null;
  reviewed_by: string | null;
  created_at: string;
}

export interface ReferralRecord {
  id: number;
  referral_code: string;
  pseudonym_id: string;
  district: string;
  block: string;
  originating_service: string;
  destination_facility: string;
  service_category: string;
  referral_date: string;
  assigned_professional: string;
  referral_status: string;
  follow_up_due_date: string;
  follow_up_status: string;
  follow_up_notes: string | null;
  professional_review_notes: string | null;
  consent_recorded: boolean;
  last_contact_date: string | null;
  created_at: string;
}

export interface IngestionJob {
  id: number;
  filename: string;
  uploaded_by: string;
  upload_date: string;
  total_rows: number;
  valid_rows: number;
  invalid_rows: number;
  duplicate_rows: number;
  missing_values_handled: number;
  status: string;
  field_mappings: string | null;
  quality_report: string | null;
  is_synthetic: boolean;
}

export interface CSVValidationPreviewRecord {
  row_index: number;
  record_code: string;
  district: string;
  block: string;
  record_date: string;
  service_category: string;
  validation_status: 'Accepted' | 'Duplicate' | 'Missing Fields Imputed' | 'Rejected';
  validation_note: string;
}

export interface CSVValidationPreviewResponse {
  filename: string;
  total_rows: number;
  accepted_rows: number;
  rejected_rows: number;
  duplicate_rows: number;
  missing_fields_count: number;
  error_samples: string[];
  preview_rows: CSVValidationPreviewRecord[];
  can_import: boolean;
}

export interface PaginatedAuditLogResponse {
  items: AuditLog[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface SystemSettings {
  z_score_threshold: number;
  isolation_forest_contamination: number;
  baseline_window_months: number;
  retention_period_months: number;
  consent_enforced: boolean;
  active_model: string;
  dpdpa_alignment_notice: string;
}

export interface AssistantResponse {
  query: string;
  answer: string;
  supporting_evidence: any;
  suggested_actions: string[];
  district?: string | null;
  reporting_period: string;
  dataset_classification: string;
  sql_metrics_summary: any;
  insufficient_data: boolean;
  disclaimer: string;
}

export interface AuditLog {
  id: number;
  timestamp: string;
  user_id: number | null;
  user_email: string;
  user_role: string;
  action: string;
  resource_type: string;
  resource_id: string | null;
  ip_address: string | null;
  details: string | null;
  client_origin?: string;
}
