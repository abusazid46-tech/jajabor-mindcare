import React, { useState } from 'react';
import { DistrictDetail } from '../types';
import { MapPin, AlertCircle, CheckCircle, Info } from 'lucide-react';

interface AssamMapProps {
  districts: DistrictDetail[];
  selectedDistrict: string | null;
  onSelectDistrict: (district: string) => void;
}

export const AssamMap: React.FC<AssamMapProps> = ({
  districts,
  selectedDistrict,
  onSelectDistrict,
}) => {
  const [hoveredDistrict, setHoveredDistrict] = useState<string | null>(null);

  const getDistrictInfo = (name: string) => {
    return districts.find((d) => d.district.toLowerCase() === name.toLowerCase());
  };

  const getStatusColor = (name: string) => {
    const info = getDistrictInfo(name);
    if (!info) return '#cbd5e1'; // Inactive/Future expansion district
    if (info.risk_level === 'Attention Required') return '#f43f5e'; // Rose
    if (info.risk_level === 'Moderate Strain') return '#f59e0b'; // Amber
    return '#0d9488'; // Teal
  };

  const kmInfo = getDistrictInfo('Kamrup Metro');
  const bpInfo = getDistrictInfo('Barpeta');
  const currentInfo = hoveredDistrict ? getDistrictInfo(hoveredDistrict) : (selectedDistrict ? getDistrictInfo(selectedDistrict) : null);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      {/* Schematic Map Notice */}
      <div className="mb-3 bg-slate-50 border border-slate-200 rounded-lg p-2.5 flex items-center space-x-2 text-xs text-slate-600">
        <Info className="w-4 h-4 text-teal-600 shrink-0" />
        <span>
          <strong>Administrative Disclaimer:</strong> Schematic representation for administrative demonstration. Full GIS boundary mapping to be integrated in production phase.
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-1.5">
            <MapPin className="w-4 h-4 text-teal-600" />
            <span>Illustrative Assam District Intelligence Map</span>
          </h3>
          <p className="text-xs text-slate-500">
            Demonstration Scope: Kamrup Metro & Barpeta (Expandable to all administrative districts upon statewide rollout)
          </p>
        </div>
        {/* Legend */}
        <div className="flex items-center space-x-3 text-xs">
          <div className="flex items-center space-x-1">
            <span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span>
            <span className="text-slate-600 font-medium">Attention Required</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
            <span className="text-slate-600 font-medium">Moderate Strain</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-3 h-3 rounded-full bg-teal-600 inline-block"></span>
            <span className="text-slate-600 font-medium">Optimal</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-3 h-3 rounded-full bg-slate-300 inline-block"></span>
            <span className="text-slate-400 font-medium">Future Statewide Expansion</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
        {/* Interactive SVG Map */}
        <div className="lg:col-span-2 relative bg-slate-50/80 rounded-xl p-3 border border-slate-200/80 flex items-center justify-center min-h-[300px]">
          <svg
            viewBox="0 0 900 480"
            className="w-full h-auto max-h-[380px] drop-shadow-sm select-none"
          >
            {/* Background outline of Assam valley */}
            <path
              d="M 60,260 L 110,210 L 170,180 L 230,200 L 290,160 L 370,170 L 450,150 L 530,130 L 620,110 L 720,100 L 820,120 L 870,170 L 830,220 L 760,250 L 690,260 L 610,270 L 550,290 L 480,290 L 410,280 L 340,300 L 280,310 L 220,330 L 160,330 L 100,320 Z"
              fill="#f1f5f9"
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeDasharray="4 4"
            />

            {/* Non-pilot background districts (Stylized Assam geography for context) */}
            {/* Lower Assam / Bodoland */}
            <path
              d="M 70,250 L 120,215 L 180,210 L 160,270 L 100,285 Z"
              fill="#e2e8f0"
              stroke="#94a3b8"
              strokeWidth="1.2"
              className="hover:fill-slate-300 transition cursor-pointer"
            >
              <title>Dhubri & Kokrajhar (Pilot Phase 2 Expansion)</title>
            </path>
            <text x="110" y="250" fontSize="11" fill="#64748b" fontWeight="600">Lower Assam</text>

            {/* BARPETA PILOT DISTRICT (Interactive Path) */}
            <g
              onClick={() => onSelectDistrict('Barpeta')}
              onMouseEnter={() => setHoveredDistrict('Barpeta')}
              onMouseLeave={() => setHoveredDistrict(null)}
              className="cursor-pointer transition-transform duration-150 hover:scale-[1.02]"
            >
              <path
                d="M 180,210 L 250,195 L 280,240 L 245,285 L 175,270 Z"
                fill={getStatusColor('Barpeta')}
                stroke={selectedDistrict === 'Barpeta' ? '#0f172a' : '#ffffff'}
                strokeWidth={selectedDistrict === 'Barpeta' ? '3.5' : '1.8'}
                className="filter hover:brightness-110"
              />
              <circle cx="225" cy="242" r="4" fill="#ffffff" />
              <text x="195" y="246" fontSize="13" fill="#ffffff" fontWeight="bold">
                BARPETA
              </text>
              <text x="200" y="260" fontSize="10" fill="#ffffff" fontWeight="500">
                (Pilot District)
              </text>
            </g>

            {/* Nalbari & Baksa bridge */}
            <path
              d="M 250,195 L 320,185 L 340,230 L 280,240 Z"
              fill="#e2e8f0"
              stroke="#94a3b8"
              strokeWidth="1.2"
            >
              <title>Nalbari / Baksa</title>
            </path>
            <text x="280" y="215" fontSize="10" fill="#64748b">Nalbari</text>

            {/* KAMRUP METRO PILOT DISTRICT (Interactive Path) */}
            <g
              onClick={() => onSelectDistrict('Kamrup Metro')}
              onMouseEnter={() => setHoveredDistrict('Kamrup Metro')}
              onMouseLeave={() => setHoveredDistrict(null)}
              className="cursor-pointer transition-transform duration-150 hover:scale-[1.02]"
            >
              <path
                d="M 280,240 L 350,230 L 380,285 L 320,305 L 245,285 Z"
                fill={getStatusColor('Kamrup Metro')}
                stroke={selectedDistrict === 'Kamrup Metro' ? '#0f172a' : '#ffffff'}
                strokeWidth={selectedDistrict === 'Kamrup Metro' ? '3.5' : '1.8'}
                className="filter hover:brightness-110"
              />
              <circle cx="315" cy="270" r="4" fill="#ffffff" />
              <text x="270" y="272" fontSize="13" fill="#ffffff" fontWeight="bold">
                KAMRUP METRO
              </text>
              <text x="290" y="286" fontSize="10" fill="#ffffff" fontWeight="500">
                (Guwahati / GMCH)
              </text>
            </g>

            {/* Central Assam (Morigaon, Nagaon, Darrang) */}
            <path
              d="M 350,230 L 440,210 L 460,270 L 380,285 Z"
              fill="#e2e8f0"
              stroke="#94a3b8"
              strokeWidth="1.2"
            >
              <title>Nagaon / Morigaon (Phase 2 Expansion)</title>
            </path>
            <text x="390" y="250" fontSize="11" fill="#64748b" fontWeight="600">Central Assam</text>

            {/* Upper Assam (Sonitpur, Jorhat, Dibrugarh, Tinsukia) */}
            <path
              d="M 440,210 L 580,160 L 690,140 L 800,130 L 840,180 L 730,230 L 610,240 L 460,270 Z"
              fill="#e2e8f0"
              stroke="#94a3b8"
              strokeWidth="1.2"
            >
              <title>Upper Assam (Phase 2 Expansion)</title>
            </path>
            <text x="610" y="195" fontSize="13" fill="#64748b" fontWeight="600">Upper Assam (Jorhat / Dibrugarh)</text>

            {/* Barak Valley (Cachar, Karimganj, Hailakandi) */}
            <path
              d="M 360,330 L 430,320 L 450,380 L 370,390 Z"
              fill="#e2e8f0"
              stroke="#94a3b8"
              strokeWidth="1.2"
            >
              <title>Barak Valley (Phase 2 Expansion)</title>
            </path>
            <text x="380" y="360" fontSize="10" fill="#64748b" fontWeight="600">Barak Valley</text>
          </svg>

          {/* Quick toggle chips */}
          <div className="absolute bottom-2 left-2 flex items-center space-x-2">
            <button
              onClick={() => onSelectDistrict('Kamrup Metro')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition ${
                selectedDistrict === 'Kamrup Metro'
                  ? 'bg-teal-700 text-white border-teal-800 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              Kamrup Metro
            </button>
            <button
              onClick={() => onSelectDistrict('Barpeta')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition ${
                selectedDistrict === 'Barpeta'
                  ? 'bg-teal-700 text-white border-teal-800 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              Barpeta
            </button>
          </div>
        </div>

        {/* District Detail Sidebar */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
          {currentInfo ? (
            <div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div>
                  <span className="text-[10px] uppercase font-bold text-teal-600 tracking-wider">
                    District Focus
                  </span>
                  <h4 className="text-base font-bold text-slate-900">{currentInfo.district}</h4>
                </div>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    currentInfo.risk_level === 'Attention Required'
                      ? 'bg-rose-100 text-rose-700'
                      : currentInfo.risk_level === 'Moderate Strain'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-teal-100 text-teal-700'
                  }`}
                >
                  {currentInfo.risk_level}
                </span>
              </div>

              <div className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Service Requests:</span>
                  <span className="font-semibold text-slate-900">{currentInfo.total_requests}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Active Counsellors:</span>
                  <span className="font-semibold text-slate-900">{currentInfo.active_counsellors}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Caseload Utilization:</span>
                  <span className="font-bold text-slate-900">{currentInfo.utilization_rate}%</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Follow-up Completion:</span>
                  <span className="font-semibold text-slate-900">{currentInfo.followup_completion_rate}%</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Outreach Camps Planned:</span>
                  <span className="font-semibold text-slate-900">{currentInfo.outreach_camps_count}</span>
                </div>
              </div>

              {/* Block level breakdown badges */}
              <div className="mt-4">
                <span className="text-[11px] font-bold text-slate-700 block mb-1.5">
                  Administrative Blocks ({currentInfo.blocks.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {currentInfo.blocks.map((blk) => (
                    <span
                      key={blk.block}
                      className={`text-[10px] px-2 py-0.5 rounded font-medium border ${
                        blk.status === 'High Strain'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : blk.status === 'Moderate Strain'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}
                    >
                      {blk.block} ({blk.capacity_utilization}%)
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400">
              <Info className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-xs">Click or hover over Kamrup Metro or Barpeta to inspect block-level metrics.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

