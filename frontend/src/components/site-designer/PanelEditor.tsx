'use client';

import React from 'react';
import { Sparkles, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SolarPanel } from '@/lib/site-designer/types';

interface PanelEditorProps {
  panels: SolarPanel[];
  onAutoPlace: () => void;
  onClearPanels: () => void;
  onAddSinglePanel: () => void;
  isPlacingManually?: boolean;
  onToggleManualPlace?: () => void;
  panelModelName?: string;
  wattage?: number;
}

export const PanelEditor: React.FC<PanelEditorProps> = ({
  panels,
  onAutoPlace,
  onClearPanels,
  onAddSinglePanel,
  isPlacingManually = false,
  onToggleManualPlace,
  panelModelName = '540W Mono PERC',
  wattage = 540
}) => {
  const totalKw = ((panels.length * wattage) / 1000).toFixed(2);

  return (
    <div className="space-y-3.5 bg-slate-50 border border-slate-200 rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Panel Placement Array</h4>
          <span className="text-[11px] text-slate-500 font-medium">{panelModelName}</span>
        </div>
        <div className="text-right">
          <span className="text-sm font-black text-blue-700">{totalKw} kWp</span>
          <span className="text-[10px] text-slate-400 block">{panels.length} Placed</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          size="sm"
          onClick={onAutoPlace}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl gap-1.5 shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5" /> Auto-Fill Roof
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onAddSinglePanel}
          className="border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-xs rounded-xl gap-1.5"
        >
          <Plus className="w-3.5 h-3.5 text-blue-500" /> Add Panel
        </Button>
      </div>

      {onToggleManualPlace && (
        <Button
          type="button"
          size="sm"
          onClick={onToggleManualPlace}
          className={`w-full rounded-xl text-xs font-bold gap-2 transition-all ${
            isPlacingManually
              ? 'bg-amber-600 hover:bg-amber-700 text-white animate-pulse'
              : 'bg-slate-800 hover:bg-slate-900 text-white'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          {isPlacingManually ? '✓ Click on Map to Place (Active)' : '✏️ Click on Map to Fix Panels Manually'}
        </Button>
      )}

      <div className="bg-blue-50 border border-blue-200/60 rounded-xl p-2.5 text-[11px] text-blue-800 space-y-1">
        <p className="font-semibold flex items-center gap-1.5">
          <span>💡 Manual Panel Controls:</span>
        </p>
        <p className="text-blue-700">
          • <strong>Drag & Drop</strong> any placed panel on the 2D map to move it to exact coordinates.
        </p>
        <p className="text-blue-700">
          • <strong>Click any panel</strong> on the map to remove or reposition it.
        </p>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
        <span className="text-slate-500 font-medium">Standard Orientation:</span>
        <span className="font-bold text-slate-800 bg-white px-2 py-0.5 rounded-md border border-slate-200">
          Portrait (18° South Tilt)
        </span>
      </div>

      {panels.length > 0 && (
        <div className="flex justify-between items-center text-xs pt-1">
          <span className="text-slate-400">Clear layout:</span>
          <button
            type="button"
            onClick={onClearPanels}
            className="text-red-600 hover:text-red-700 font-bold hover:underline"
          >
            Reset Panels
          </button>
        </div>
      )}
    </div>
  );
};

export default PanelEditor;
