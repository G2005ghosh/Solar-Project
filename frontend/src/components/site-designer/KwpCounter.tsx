'use client';

import React from 'react';
import { Zap, SunMedium, IndianRupee } from 'lucide-react';

interface KwpCounterProps {
  panelCount: number;
  wattagePerPanel?: number;
  className?: string;
}

export const KwpCounter: React.FC<KwpCounterProps> = ({
  panelCount,
  wattagePerPanel = 540,
  className = ''
}) => {
  const kwp = (panelCount * wattagePerPanel) / 1000;
  const estimatedUnitsPerMonth = Math.round(kwp * 125); // ~125 units/month per kWp in India
  const monthlySavings = estimatedUnitsPerMonth * 8.5; // ~₹8.5/unit average tier

  return (
    <div className={`bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-4 rounded-2xl shadow-lg border border-blue-400/30 ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold text-blue-200 uppercase tracking-widest block">
            Real-Time System Capacity
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-3xl font-black tracking-tight">{kwp.toFixed(2)}</span>
            <span className="text-sm font-bold text-blue-200">kWp DC</span>
          </div>
        </div>

        <div className="text-right">
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 text-xs font-bold backdrop-blur-sm">
            <SunMedium className="w-3.5 h-3.5 text-yellow-300" />
            <span>{panelCount} Panels</span>
          </div>
          <span className="text-[10px] text-blue-200 block mt-1">@ {wattagePerPanel}W Mono PERC</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/15 text-xs">
        <div className="flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
          <div>
            <span className="text-blue-200 text-[10px] block">Monthly Yield</span>
            <span className="font-bold">~{estimatedUnitsPerMonth} kWh</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <IndianRupee className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <div>
            <span className="text-blue-200 text-[10px] block">Est. Bill Savings</span>
            <span className="font-bold">₹{monthlySavings.toLocaleString('en-IN')}/mo</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KwpCounter;
