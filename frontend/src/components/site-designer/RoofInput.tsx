'use client';

import React from 'react';
import { Ruler, Maximize2, Compass } from 'lucide-react';
import { Point2D } from '@/lib/site-designer/types';

interface RoofInputProps {
  roofPoints: Point2D[];
  pitch: number;
  azimuth: number;
  onPitchChange: (pitch: number) => void;
  onAzimuthChange: (az: number) => void;
}

export const RoofInput: React.FC<RoofInputProps> = ({
  roofPoints,
  pitch,
  azimuth,
  onPitchChange,
  onAzimuthChange
}) => {
  // Real polygon area calculation using Shoelace formula
  const count = roofPoints ? roofPoints.length : 0;
  let estimatedM2 = 60;
  if (roofPoints && roofPoints.length >= 3) {
    let area = 0;
    for (let i = 0; i < roofPoints.length; i++) {
      const j = (i + 1) % roofPoints.length;
      area += roofPoints[i].x * roofPoints[j].y;
      area -= roofPoints[j].x * roofPoints[i].y;
    }
    const rawArea = Math.abs(area) / 2;
    // Map coordinate scale to real meters squared
    estimatedM2 = Math.max(20, Math.round(rawArea > 100 ? rawArea * 0.15 : rawArea));
  }
  const estimatedSqFt = Math.round(estimatedM2 * 10.764);

  return (
    <div className="space-y-3.5 bg-slate-50 border border-slate-200 rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Ruler className="w-4 h-4 text-blue-600" />
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Roof Geometry &amp; Slope</h4>
        </div>
        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
          RCC Flat Roof
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-2.5 bg-white rounded-xl border border-slate-200">
          <span className="text-[10px] font-semibold text-slate-400 block uppercase">Total Area</span>
          <span className="font-extrabold text-slate-900 text-sm">{estimatedSqFt} sq. ft</span>
          <span className="text-[10px] text-slate-500 block">(~{estimatedM2} m²)</span>
        </div>

        <div className="p-2.5 bg-white rounded-xl border border-slate-200">
          <span className="text-[10px] font-semibold text-slate-400 block uppercase">Vertices</span>
          <span className="font-extrabold text-blue-600 text-sm">{count} Boundary Points</span>
          <span className="text-[10px] text-slate-500 block">CAD Closed Polyline</span>
        </div>
      </div>

      {/* Pitch Slider */}
      <div>
        <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
          <span className="flex items-center gap-1">
            <Maximize2 className="w-3.5 h-3.5 text-blue-500" /> Roof Pitch / Incline:
          </span>
          <span className="font-mono font-bold text-blue-700">{pitch}° Slope</span>
        </div>
        <input
          type="range"
          min="0"
          max="35"
          value={pitch}
          onChange={(e) => onPitchChange(Number(e.target.value))}
          className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
        />
        <div className="flex justify-between text-[9px] text-slate-400 mt-0.5 font-mono">
          <span>0° (Flat Terrace)</span>
          <span>15° (Mild Slope)</span>
          <span>35° (Steep Roof)</span>
        </div>
      </div>

      {/* Azimuth / True South Orientation */}
      <div>
        <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
          <span className="flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-blue-500" /> Roof Facing Azimuth:
          </span>
          <span className="font-mono font-bold text-blue-700">{azimuth}°</span>
        </div>
        <input
          type="range"
          min="90"
          max="270"
          value={azimuth}
          onChange={(e) => onAzimuthChange(Number(e.target.value))}
          className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
        />
        <div className="text-[10px] text-slate-500 font-mono text-center mt-0.5">
          {azimuth === 180 ? 'Direct True South (Optimal)' : azimuth < 180 ? 'Facing South-East' : 'Facing South-West'}
        </div>
      </div>
    </div>
  );
};

export default RoofInput;
