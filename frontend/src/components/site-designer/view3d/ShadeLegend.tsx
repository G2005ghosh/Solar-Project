'use client';

import React from 'react';
import { ShieldAlert, Info } from 'lucide-react';

export const ShadeLegend: React.FC = () => {
  return (
    <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-3 text-slate-200 shadow-xl max-w-xs">
      <div className="flex items-center gap-1.5 text-xs font-bold text-white mb-2">
        <Info className="w-3.5 h-3.5 text-blue-400" />
        <span>Solar Irradiance &amp; Shade Legend</span>
      </div>

      <div className="space-y-1.5 text-[11px]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-blue-600 shadow-sm shadow-blue-500/50" />
            <span className="text-slate-300">100% Direct Irradiance</span>
          </div>
          <span className="font-mono text-emerald-400 font-bold">&gt; 5.2 kWh/m²</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50" />
            <span className="text-slate-300">Partial Shade Zone</span>
          </div>
          <span className="font-mono text-amber-400 font-bold">3.8 - 4.5 kWh/m²</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-slate-700 shadow-sm" />
            <span className="text-slate-400">Heavy Obstacle Shadow</span>
          </div>
          <span className="font-mono text-red-400 font-bold">&lt; 2.5 kWh/m²</span>
        </div>
      </div>

      <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center gap-1.5 text-[10px] text-amber-300">
        <ShieldAlert className="w-3 h-3 shrink-0" />
        <span>Panels automatically avoid the 1.5m obstacle shadow zone.</span>
      </div>
    </div>
  );
};

export default ShadeLegend;
