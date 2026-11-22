import React, { useState, useEffect } from 'react';
import { MapPin, Users, Building, Activity, CalendarCheck, AlertTriangle, RefreshCw, Info } from 'lucide-react';
import { DistrictDetail, User } from '../types';
import { api } from '../services/api';
import { AssamMap } from '../components/AssamMap';

interface DistrictViewProps {
  currentUser: User;
  onNavigateToTab?: (tab: string) => void;
}

export const DistrictView: React.FC<DistrictViewProps> = ({ currentUser, onNavigateToTab }) => {
  const [districts, setDistricts] = useState<DistrictDetail[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<string>(
    currentUser.role === 'district_manager' && currentUser.district ? currentUser.district : 'Kamrup Metro'
  );
  const [loading, setLoading] = useState(true);

  const fetchDistricts = async () => {
    setLoading(true);
    try {
      const res = await api.getDistricts();
      setDistricts(res.districts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDistricts();
  }, []);

  const activeDistrictData = districts.find(
    (d) => d.district.toLowerCase() === selectedDistrict.toLowerCase()
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">
            Geospatial & Administrative Telemetry
          </span>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-teal-600" />
            <span>District & Block-Level Intelligence</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Geographic service gap identification, facility caseload strain, and outreach coverage mapping.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {currentUser.role === 'district_manager' && currentUser.district ? (
            <div className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-semibold text-slate-700">
              District: <span className="text-teal-700">{currentUser.district}</span>
            </div>
          ) : (
            <div className="flex rounded-lg border border-slate-300 p-0.5 bg-slate-100">
              <button
                onClick={() => setSelectedDistrict('Kamrup Metro')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                  selectedDistrict === 'Kamrup Metro'
                    ? 'bg-white text-teal-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Kamrup Metro
              </button>
              <button
                onClick={() => setSelectedDistrict('Barpeta')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                  selectedDistrict === 'Barpeta'
                    ? 'bg-white text-teal-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Barpeta
              </button>
            </div>
          )}

          <button
            onClick={fetchDistricts}
            className="p-2 text-slate-600 hover:text-teal-600 rounded-lg hover:bg-slate-100"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Interactive Assam Map */}
      <AssamMap
        districts={districts}
        selectedDistrict={selectedDistrict}
        onSelectDistrict={(d) => setSelectedDistrict(d)}
      />

      {/* Block-Level Breakdown Cards */}
      {activeDistrictData && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Administrative Blocks in {activeDistrictData.district}
              </h3>
              <p className="text-xs text-slate-500">
                Block-wise demand volume, counselling capacity strain, and follow-up verification.
              </p>
            </div>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                activeDistrictData.risk_level === 'Attention Required'
                  ? 'bg-rose-100 text-rose-700'
                  : activeDistrictData.risk_level === 'Moderate Strain'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-teal-100 text-teal-800'
              }`}
            >
              Overall District Status: {activeDistrictData.risk_level}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeDistrictData.blocks.map((blk) => (
              <div
                key={blk.block}
                className={`rounded-xl border p-4 flex flex-col justify-between transition hover:shadow-md ${
                  blk.status === 'High Strain'
                    ? 'border-rose-200 bg-rose-50/20'
                    : blk.status === 'Moderate Strain'
                    ? 'border-amber-200 bg-amber-50/20'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-bold text-slate-900">{blk.block}</h4>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        blk.status === 'High Strain'
                          ? 'bg-rose-100 text-rose-700'
                          : blk.status === 'Moderate Strain'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {blk.status}
                    </span>
                  </div>

                  {/* Utilization Progress Bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500">Capacity Utilization</span>
                      <span className="font-bold text-slate-900">{blk.capacity_utilization}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-2 rounded-full ${
                          blk.capacity_utilization > 90
                            ? 'bg-rose-500'
                            : blk.capacity_utilization > 80
                            ? 'bg-amber-500'
                            : 'bg-teal-500'
                        }`}
                        style={{ width: `${Math.min(100, blk.capacity_utilization)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="flex justify-between">
                      <span>Service Requests:</span>
                      <span className="font-semibold text-slate-900">{blk.service_requests}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active Counsellors:</span>
                      <span className="font-semibold text-slate-900">{blk.active_counsellors}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Pending Referrals:</span>
                      <span className="font-semibold text-amber-700">{blk.pending_referrals}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Follow-up Rate:</span>
                      <span
                        className={`font-semibold ${
                          blk.followup_completion_rate < 65 ? 'text-rose-600' : 'text-slate-900'
                        }`}
                      >
                        {blk.followup_completion_rate}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Outreach Camps:</span>
                      <span className="font-semibold text-slate-900">{blk.camps_held}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  {blk.status === 'High Strain' ? (
                    <span className="text-rose-600 font-semibold flex items-center space-x-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Camp / Staffing Needed</span>
                    </span>
                  ) : (
                    <span className="text-slate-400 font-medium">Caseload within threshold</span>
                  )}
                  <button
                    onClick={() => onNavigateToTab?.('outreach')}
                    className="text-teal-600 hover:text-teal-800 font-bold"
                  >
                    Plan Outreach →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

