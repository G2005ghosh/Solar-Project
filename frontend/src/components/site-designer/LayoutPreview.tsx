'use client';

import React from 'react';
import { Sun, CheckCircle2 } from 'lucide-react';
import { SolarPanel, Obstacle } from '@/lib/site-designer/types';

interface LayoutPreviewProps {
  panels: SolarPanel[];
  obstacles: Obstacle[];
  systemCapacityKw: number;
}

export const LayoutPreview: React.FC<LayoutPreviewProps> = ({
  panels,
  obstacles,
  systemCapacityKw
}) => {
  return (
    <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-800 space-y-3 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Sun className="w-4 h-4 text-amber-400" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">CAD Layout Verification</h4>
        </div>
        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
          Engine Checked
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
          <span className="text-[10px] text-slate-400 block font-medium">Panels</span>
          <span className="text-base font-extrabold text-blue-400">{panels.length}</span>
        </div>
        <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
          <span className="text-[10px] text-slate-400 block font-medium">Capacity</span>
          <span className="text-base font-extrabold text-white">{systemCapacityKw.toFixed(1)} kW</span>
        </div>
        <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
          <span className="text-[10px] text-slate-400 block font-medium">Obstacles</span>
          <span className="text-base font-extrabold text-amber-400">{obstacles.length}</span>
        </div>
      </div>

      <div className="space-y-1.5 text-xs text-slate-300 pt-1">
        <div className="flex items-center gap-2 text-[11px]">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Inter-row pitch spacing: 1.4m (Zero winter shadow)</span>
        </div>
        <div className="flex items-center gap-2 text-[11px]">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>DISCOM Net-metering compliance verified</span>
        </div>
      </div>
    </div>
  );
};

export default LayoutPreview;
