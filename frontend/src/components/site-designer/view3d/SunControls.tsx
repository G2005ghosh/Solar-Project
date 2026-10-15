'use client';

import React from 'react';
import { Sun, Clock, Compass } from 'lucide-react';

interface SunControlsProps {
  azimuth: number;
  elevation: number;
  onAzimuthChange: (val: number) => void;
  onElevationChange: (val: number) => void;
}

export const SunControls: React.FC<SunControlsProps> = ({
  azimuth,
  elevation,
  onAzimuthChange,
  onElevationChange
}) => {
  // Convert elevation & azimuth to approx solar time of day
  const getTimeString = (elev: number, az: number) => {
    if (az < 135) return '09:00 AM (Morning)';
    if (az < 165) return '11:00 AM (Midday)';
    if (az <= 195) return '12:30 PM (Solar Noon)';
    if (az <= 225) return '02:30 PM (Afternoon)';
    return '04:30 PM (Late Afternoon)';
  };

  const getAzimuthLabel = (az: number) => {
    if (az === 180) return 'South (180° - Maximum Indian Irradiance)';
    if (az < 180) return `South-East (${az}°)`;
    return `South-West (${az}°)`;
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-2xl p-4 text-slate-200 shadow-2xl space-y-3.5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Sun className="w-4 h-4 text-amber-400 animate-pulse" />
          <span className="text-xs font-bold text-white tracking-wide uppercase">Sun & Shadow Simulation</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono bg-amber-500/10 text-amber-300 px-2.5 py-1 rounded-full border border-amber-500/20">
          <Clock className="w-3 h-3" />
          <span>{getTimeString(elevation, azimuth)}</span>
        </div>
      </div>

      <div>
        <div className="flex justify-between text-[11px] font-medium text-slate-300 mb-1.5">
          <span className="flex items-center gap-1 text-slate-400">
            <Sun className="w-3 h-3 text-amber-400" /> Sun Altitude / Elevation:
          </span>
          <span className="font-mono font-bold text-amber-400">{elevation}°</span>
        </div>
        <input
          type="range"
          min="15"
          max="80"
          value={elevation}
          onChange={(e) => onElevationChange(Number(e.target.value))}
          className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
        />
        <div className="flex justify-between text-[9px] text-slate-500 mt-1 font-mono">
          <span>Low Horizon (15°)</span>
          <span>Zenith Peak (80°)</span>
        </div>
      </div>

      <div>
        <div className="flex justify-between text-[11px] font-medium text-slate-300 mb-1.5">
          <span className="flex items-center gap-1 text-slate-400">
            <Compass className="w-3 h-3 text-blue-400" /> Solar Azimuth:
          </span>
          <span className="font-mono font-bold text-blue-400">{azimuth}°</span>
        </div>
        <input
          type="range"
          min="90"
          max="270"
          value={azimuth}
          onChange={(e) => onAzimuthChange(Number(e.target.value))}
          className="w-full accent-blue-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
        />
        <div className="text-[10px] text-slate-400 mt-1 font-mono text-center">
          {getAzimuthLabel(azimuth)}
        </div>
      </div>
    </div>
  );
};

export default SunControls;
