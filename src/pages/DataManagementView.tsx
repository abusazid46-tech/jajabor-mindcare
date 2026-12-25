import React, { useState, useEffect } from 'react';
import {
  Database,
  Upload,
  CheckCircle,
  AlertTriangle,
  FileText,
  RefreshCw,
  ShieldAlert,
  ArrowRight,
  Download,
  Info,
  Check,
  XCircle,
  Eye,
  Layers
} from 'lucide-react';
import { IngestionJob, CSVValidationPreviewResponse, User } from '../types';
import { api } from '../services/api';

interface DataManagementViewProps {
  currentUser: User;
}

export const DataManagementView: React.FC<DataManagementViewProps> = ({ currentUser }) => {
  const [jobs, setJobs] = useState<IngestionJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<CSVValidationPreviewResponse | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<IngestionJob | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await api.getIngestionJobs();
      setJobs(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setUploadError(null);
      setUploadSuccess(null);
      setShowConfirm(false);
      setPreview(null);

      // Automatically run validation preview on file selection
      setValidating(true);
      try {
        const previewRes = await api.validatePreviewCsv(file);
        setPreview(previewRes);
      } catch (err: any) {
        setUploadError(err.message || 'Failed to inspect CSV schema.');
      } finally {
        setValidating(false);
      }
    }
  };

  const handleConfirmImport = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const res = await api.uploadCsv(selectedFile);
      setUploadSuccess(res);
      setSelectedFile(null);
      setPreview(null);
      setShowConfirm(false);
      await fetchJobs();
    } catch (err: any) {
      setUploadError(err.message || 'File ingestion failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadSample = () => {
    const csvContent =
      "CallID,District,Block,Date,Category,Duration,AgeGroup,Gender,Urgency,ReferralNeeded\n" +
      "TM-DEMO-001,Kamrup Metro,Dispur,2026-11-21,Stress & Academic Pressure,480,15-24,Female,Moderate Emotional Distress,Yes\n" +
      "TM-DEMO-002,Kamrup Metro,Sonapur,2026-11-21,General Anxiety & Somatic Concerns,360,25-44,Male,Routine Informational,No\n" +
      "TM-DEMO-003,Barpeta,Barpeta Town,2026-11-21,Substance Misuse Support,540,25-44,Male,Urgent Professional Consultation,Yes\n" +
      "TM-DEMO-004,Barpeta,Sarbhog,2026-11-21,Family & Relationship Conflict,410,15-24,Female,Routine Informational,No\n";

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'telemanas_synthetic_demo_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">
            Module 6: Extensible Ingestion Engine
          </span>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <Database className="w-5 h-5 text-teal-600" />
            <span>Proposed Tele-MANAS & Programme Data Ingestion Hub</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            CSV batch ingestion with pre-import validation preview, duplicate filtering, and automated quality metrics.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleDownloadSample}
            className="flex items-center space-x-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Sample CSV Template</span>
          </button>
          <button
            onClick={fetchJobs}
            className="p-2 text-slate-600 hover:text-teal-600 rounded-lg hover:bg-slate-100"
            title="Refresh Ingestion Records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Safety & Protocol Directive */}
      <div className="bg-slate-900 text-slate-200 rounded-xl p-4 border border-slate-800 shadow-sm flex items-start space-x-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs">
          <span className="font-bold text-amber-300 block mb-0.5">
            DATA INGESTION PROTOCOL & GOVERNMENT AUTHORISATION NOTICE
          </span>
          Actual Tele-MANAS database integration is subject to formal government data-sharing approvals. This platform provides an extensible CSV schema mapping and validation pipeline, operating exclusively on authorised or de-identified datasets. It does not scrape or probe external restricted systems.
        </div>
      </div>

      {/* Upload & Validation Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Box (1 Col) */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">
              Select Batch Dataset (.csv)
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Select an authorised Tele-MANAS or DMHP programme export file for automated validation.
            </p>

            <div className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-teal-500 transition cursor-pointer bg-slate-50">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                  id="csv-file-input"
                />
                <label htmlFor="csv-file-input" className="cursor-pointer">
                  <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <span className="text-xs font-semibold text-teal-700 block">
                    {selectedFile ? selectedFile.name : 'Choose CSV file to inspect'}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-1">
                    Accepts de-identified Tele-MANAS format (.csv)
                  </span>
                </label>
              </div>

              {selectedFile && (
                <div className="text-xs bg-teal-50 text-teal-900 p-2.5 rounded-lg border border-teal-200 flex items-center justify-between">
                  <span className="font-medium truncate max-w-[180px]">{selectedFile.name}</span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </span>
                </div>
              )}

              {validating && (
                <div className="text-xs bg-sky-50 text-sky-800 p-2.5 rounded-lg border border-sky-200 flex items-center space-x-2">
                  <RefreshCw className="w-4 h-4 text-sky-600 animate-spin shrink-0" />
                  <span>Inspecting file schema, detecting duplicates, and assessing quality...</span>
                </div>
              )}

              {uploadError && (
                <div className="text-xs bg-rose-50 text-rose-800 p-2.5 rounded-lg border border-rose-200 flex items-center space-x-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              {/* Confirmation and Commit Action */}
              {preview && preview.can_import && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  {!showConfirm ? (
                    <button
                      type="button"
                      onClick={() => setShowConfirm(true)}
                      disabled={uploading}
                      className="w-full flex items-center justify-center space-x-2 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-lg transition shadow-sm"
                    >
                      <Check className="w-4 h-4" />
                      <span>Review & Confirm Import ({preview.accepted_rows} Records)</span>
                    </button>
                  ) : (
                    <div className="p-3 bg-teal-50 rounded-lg border border-teal-200 space-y-2">
                      <div className="text-xs text-teal-900 font-semibold">
                        Confirm ingestion of {preview.accepted_rows} records into live database?
                      </div>
                      <p className="text-[10px] text-slate-600">
                        {preview.duplicate_rows} duplicate record(s) will be automatically skipped. {preview.missing_fields_count} record(s) with missing fields will be imputed.
                      </p>
                      <div className="flex space-x-2">
                        <button
                          type="button"
                          onClick={handleConfirmImport}
                          disabled={uploading}
                          className="flex-1 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded transition flex items-center justify-center space-x-1"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>{uploading ? 'Importing...' : 'Yes, Commit to Database'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowConfirm(false)}
                          disabled={uploading}
                          className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs rounded transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
            Ingested records immediately update live dashboard indicators and district caseload metrics.
          </div>
        </div>

        {/* Validation Preview & Quality Report (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          {/* Active Validation Preview Box */}
          {preview ? (
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center space-x-2">
                  <Eye className="w-4 h-4 text-teal-600" />
                  <h3 className="text-sm font-bold text-slate-900">
                    Pre-Import Validation & Quality Preview: {preview.filename}
                  </h3>
                </div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  Total: {preview.total_rows} rows
                </span>
              </div>

              {/* 4 Metric Summary Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase block">Accepted (Ready)</span>
                  <span className="text-lg font-black text-emerald-700">{preview.accepted_rows}</span>
                </div>
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <span className="text-[10px] font-bold text-amber-800 uppercase block">Duplicates (Skip)</span>
                  <span className="text-lg font-black text-amber-700">{preview.duplicate_rows}</span>
                </div>
                <div className="p-3 bg-sky-50 rounded-xl border border-sky-200">
                  <span className="text-[10px] font-bold text-sky-800 uppercase block">Missing Handled</span>
                  <span className="text-lg font-black text-sky-700">{preview.missing_fields_count}</span>
                </div>
                <div className="p-3 bg-rose-50 rounded-xl border border-rose-200">
                  <span className="text-[10px] font-bold text-rose-800 uppercase block">Rejected Rows</span>
                  <span className="text-lg font-black text-rose-700">{preview.rejected_rows}</span>
                </div>
              </div>

              {/* Sample Rows Table */}
              <div>
                <span className="text-xs font-bold text-slate-700 block mb-2">
                  Sample Data Preview (First {preview.preview_rows.length} Rows with Validation Flags):
                </span>
                <div className="border border-slate-200 rounded-lg overflow-x-auto max-h-56 overflow-y-auto">
                  <table className="w-full text-[11px] text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200 sticky top-0">
                      <tr>
                        <th className="py-2 px-2.5">Row</th>
                        <th className="py-2 px-2.5">Record ID</th>
                        <th className="py-2 px-2.5">District / Block</th>
                        <th className="py-2 px-2.5">Date</th>
                        <th className="py-2 px-2.5">Category</th>
                        <th className="py-2 px-2.5">Validation Status</th>
                        <th className="py-2 px-2.5">Inspection Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      {preview.preview_rows.map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50">
                          <td className="py-1.5 px-2.5 text-slate-400 font-sans">{r.row_index}</td>
                          <td className="py-1.5 px-2.5 font-bold text-slate-800">{r.record_code}</td>
                          <td className="py-1.5 px-2.5 text-slate-600 font-sans">{r.district} • {r.block}</td>
                          <td className="py-1.5 px-2.5 text-slate-500 font-sans">{r.record_date}</td>
                          <td className="py-1.5 px-2.5 text-slate-700 font-sans truncate max-w-[130px]">{r.service_category}</td>
                          <td className="py-1.5 px-2.5 font-sans">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                r.validation_status === 'Accepted'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : r.validation_status === 'Duplicate'
                                  ? 'bg-amber-100 text-amber-800'
                                  : r.validation_status === 'Missing Fields Imputed'
                                  ? 'bg-sky-100 text-sky-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {r.validation_status}
                            </span>
                          </td>
                          <td className="py-1.5 px-2.5 text-slate-500 font-sans text-[10px] truncate max-w-[160px]">
                            {r.validation_note}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : uploadSuccess ? (
            /* Successful Import Outcome Card */
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 shadow-sm text-xs space-y-3">
              <div className="flex items-center space-x-2 text-emerald-800 font-bold text-sm">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Import Confirmed: Records Successfully Committed to Database!</span>
              </div>
              <p className="text-slate-700">
                Batch dataset <strong>{uploadSuccess.filename}</strong> was parsed, verified, and committed. 
                All {uploadSuccess.valid_rows} records are now integrated into live programme analytics and dashboard KPIs.
              </p>
              <div className="grid grid-cols-4 gap-2 text-center bg-white p-3 rounded-lg border border-emerald-100">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Total Rows</span>
                  <span className="font-bold text-slate-900 text-sm">{uploadSuccess.total_rows}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Imported Valid</span>
                  <span className="font-bold text-emerald-600 text-sm">{uploadSuccess.valid_rows}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Duplicates Filtered</span>
                  <span className="font-bold text-amber-600 text-sm">{uploadSuccess.duplicate_rows}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Imputed Values</span>
                  <span className="font-bold text-sky-600 text-sm">{uploadSuccess.missing_values_handled}</span>
                </div>
              </div>
            </div>
          ) : (
            /* Default Architecture Overview */
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center space-x-1.5">
                <Layers className="w-4 h-4 text-teal-600" />
                <span>Configured Tele-MANAS Schema Mapping Architecture</span>
              </h3>
              <p className="text-xs text-slate-500 mb-3">
                Field mapper automatically reconciles common column naming variations and validates integrity prior to DB commit.
              </p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="font-mono font-bold text-teal-700 block">CallID / RecordID</span>
                  <span className="text-[10px] text-slate-500">Maps to Record Code (Unique ID)</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="font-mono font-bold text-teal-700 block">District & Block</span>
                  <span className="text-[10px] text-slate-500">Validated against Assam Pilot master</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="font-mono font-bold text-teal-700 block">Category / Reason</span>
                  <span className="text-[10px] text-slate-500">Maps to standard Service Category</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="font-mono font-bold text-teal-700 block">Duration / Seconds</span>
                  <span className="text-[10px] text-slate-500">Call interaction duration in seconds</span>
                </div>
              </div>
            </div>
          )}

          {/* Historical Ingestion Jobs Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">
                Audited Dataset Ingestion History ({jobs.length} Jobs Recorded)
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                Source: DataIngestionJob DB Store
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Batch File</th>
                    <th className="py-2.5 px-3">Import Date (UTC)</th>
                    <th className="py-2.5 px-3">Authorised Analyst</th>
                    <th className="py-2.5 px-3 text-right">Valid Rows</th>
                    <th className="py-2.5 px-3 text-right">Duplicates</th>
                    <th className="py-2.5 px-3 text-right">Missing Handled</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {jobs.map((j) => (
                    <tr key={j.id} className="hover:bg-slate-50 transition">
                      <td className="py-2 px-3 font-bold text-slate-800">{j.filename}</td>
                      <td className="py-2 px-3 text-slate-500 font-sans">
                        {new Date(j.upload_date).toLocaleDateString()} {new Date(j.upload_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-2 px-3 text-slate-600 font-sans truncate max-w-[140px]">{j.uploaded_by}</td>
                      <td className="py-2 px-3 text-right font-bold text-emerald-700">{j.valid_rows}</td>
                      <td className="py-2 px-3 text-right text-amber-700">{j.duplicate_rows}</td>
                      <td className="py-2 px-3 text-right text-sky-700">{j.missing_values_handled}</td>
                      <td className="py-2 px-3 text-center font-sans">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            j.status === 'Success'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {j.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {jobs.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-slate-400 font-sans">
                        No ingestion job logs recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
