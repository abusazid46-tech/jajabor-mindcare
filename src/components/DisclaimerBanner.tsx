import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';

export const DisclaimerBanner: React.FC = () => {
  return (
    <div className="bg-amber-500 text-slate-950 px-4 py-2 border-b border-amber-600 flex flex-wrap items-center justify-between text-xs font-semibold shadow-inner">
      <div className="flex items-center space-x-2">
        <AlertTriangle className="w-4 h-4 text-slate-950 shrink-0" />
        <span>
          PILOT DEMONSTRATION MODE: SYNTHETIC DATA ONLY — NOT ACTUAL PATIENT OR GOVERNMENT DATA.
        </span>
      </div>
      <div className="flex items-center space-x-3 text-slate-900 font-medium">
        <span className="hidden md:inline">
          Privacy-Conscious Decision-Support Architecture (NESFIC-D-29 Prototype)
        </span>
        <span className="bg-slate-950/20 px-2 py-0.5 rounded text-[11px] font-bold">
          NESFIC-D-29
        </span>
      </div>
    </div>
  );
};

