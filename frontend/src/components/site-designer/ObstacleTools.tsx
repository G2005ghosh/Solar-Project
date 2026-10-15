'use client';

import React from 'react';
import { Layers, ShieldAlert, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Obstacle } from '@/lib/site-designer/types';

interface ObstacleToolsProps {
  obstacles: Obstacle[];
  onAddObstacle: (type: 'tank' | 'stairwell' | 'chimney') => void;
  onRemoveObstacle: (id: string) => void;
}

export const ObstacleTools: React.FC<ObstacleToolsProps> = ({
  obstacles,
  onAddObstacle,
  onRemoveObstacle
}) => {
  return (
    <div className="space-y-3.5 bg-slate-50 border border-slate-200 rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-blue-600" />
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Rooftop Obstacles &amp; Setbacks</h4>
        </div>
        <span className="text-[10px] font-bold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded-full">
          {obstacles.length} Defined
        </span>
      </div>

      <p className="text-xs text-slate-500 leading-relaxed">
        Adding obstacles marks prohibited zones so the algorithm never places panels where shade or piping interferes.
      </p>

      {/* Add Obstacle Quick Buttons */}
      <div className="grid grid-cols-3 gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onAddObstacle('tank')}
          className="text-xs font-semibold rounded-xl border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 flex flex-col h-auto py-2.5 gap-1"
        >
          <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-[10px]">
            WT
          </span>
          <span>Water Tank</span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onAddObstacle('stairwell')}
          className="text-xs font-semibold rounded-xl border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 flex flex-col h-auto py-2.5 gap-1"
        >
          <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-[10px]">
            SC
          </span>
          <span>Stair Cabin</span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onAddObstacle('chimney')}
          className="text-xs font-semibold rounded-xl border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 flex flex-col h-auto py-2.5 gap-1"
        >
          <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-[10px]">
            AC
          </span>
          <span>HVAC / Vent</span>
        </Button>
      </div>

      {/* Active Obstacles List */}
      {obstacles.length > 0 && (
        <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Configured Obstacles
          </span>
          {obstacles.map((obs, idx) => (
            <div
              key={obs.id}
              className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200 text-xs shadow-xs"
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span className="font-semibold text-slate-800 capitalize">
                  {obs.type} #{idx + 1}
                </span>
                <span className="text-slate-400 font-mono text-[10px]">
                  ({obs.heightMeters}m H)
                </span>
              </div>
              <button
                type="button"
                onClick={() => onRemoveObstacle(obs.id)}
                className="text-slate-400 hover:text-red-500 transition-colors p-1"
                title="Remove Obstacle"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="bg-amber-50 text-amber-800 p-2.5 rounded-xl border border-amber-200 text-[11px] flex items-center gap-2">
        <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-amber-600" />
        <span>A 1.5m radial safety setback is automatically applied around all obstacles.</span>
      </div>
    </div>
  );
};

export default ObstacleTools;
