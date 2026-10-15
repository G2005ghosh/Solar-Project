'use client';

import React from 'react';
import { ShieldCheck, Check } from 'lucide-react';

export interface MountingStructure {
  id: string;
  name: string;
  material: string;
  tiltAngle: number;
  groundClearance: string;
  windSpeedRating: string;
  idealFor: string;
}

export const STRUCTURE_OPTIONS: MountingStructure[] = [
  {
    id: 'elevated-hdg',
    name: 'Elevated Super-Structure (Gazebo Style)',
    material: 'Hot-Dip Galvanized Iron (HDG)',
    tiltAngle: 18,
    groundClearance: '8.5 ft (Walkable Rooftop)',
    windSpeedRating: '170 km/h (Cyclone Resilient)',
    idealFor: 'Usable terrace, hanging clothes, sitting'
  },
  {
    id: 'standard-flush',
    name: 'Low-Tilt Ballasted Flush Mount',
    material: 'Anodized 6063-T6 Aluminum',
    tiltAngle: 12,
    groundClearance: '1.2 ft (Non-Penetrating)',
    windSpeedRating: '150 km/h',
    idealFor: 'Sloped RCC roof, zero waterproof penetration'
  },
  {
    id: 'tin-shed-clamp',
    name: 'Tin Shed Mini-Rail Railing System',
    material: 'Extruded Marine-Grade Aluminum',
    tiltAngle: 10,
    groundClearance: 'Direct Profile Fit',
    windSpeedRating: '180 km/h',
    idealFor: 'Commercial metal corrugated industrial roofs'
  }
];

interface StructurePickerProps {
  selectedId: string;
  onSelect: (structure: MountingStructure) => void;
}

export const StructurePicker: React.FC<StructurePickerProps> = ({
  selectedId,
  onSelect
}) => {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
          Mounting Sub-Structure &amp; Tilt
        </label>
        <span className="text-[10px] text-blue-600 font-semibold flex items-center gap-1">
          <ShieldCheck className="w-3 h-3" /> IS 875 Wind Tested
        </span>
      </div>

      <div className="space-y-2">
        {STRUCTURE_OPTIONS.map((struct) => {
          const isSelected = struct.id === selectedId;
          return (
            <div
              key={struct.id}
              onClick={() => onSelect(struct)}
              className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                isSelected
                  ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-500/20 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h5 className="font-bold text-slate-900 text-xs">{struct.name}</h5>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">{struct.material}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black text-blue-700">{struct.tiltAngle}° South</span>
                  {isSelected && (
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[10px] text-slate-500">
                <div>Clearance: <strong className="text-slate-800">{struct.groundClearance}</strong></div>
                <div className="text-right">Wind Rating: <strong className="text-emerald-700">{struct.windSpeedRating}</strong></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StructurePicker;
