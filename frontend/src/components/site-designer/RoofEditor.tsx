'use client';

import React from 'react';
import { SquareDashedBottomCode, RotateCw, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RoofEditorProps {
  isDrawing: boolean;
  onToggleDrawing: () => void;
  onClearPoints: () => void;
  onResetDefault: () => void;
  pointCount: number;
}

export const RoofEditor: React.FC<RoofEditorProps> = ({
  isDrawing,
  onToggleDrawing,
  onClearPoints,
  onResetDefault,
  pointCount
}) => {
  return (
    <div className="space-y-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
          <SquareDashedBottomCode className="w-4 h-4 text-blue-600" />
          <span>Roof Perimeter Editor</span>
        </h4>
        <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
          {pointCount} Vertices
        </span>
      </div>

      <p className="text-xs text-slate-500 leading-relaxed">
        Click anywhere on the satellite map to add boundary anchor points. Minimum 3 points are needed to enclose the roof area.
      </p>

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          size="sm"
          onClick={onToggleDrawing}
          className={`rounded-xl text-xs font-bold gap-1.5 transition-all ${
            isDrawing
              ? 'bg-amber-600 hover:bg-amber-700 text-white animate-pulse'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isDrawing ? (
            <>
              <Check className="w-3.5 h-3.5" /> Finish Polygon
            </>
          ) : (
            <>
              <SquareDashedBottomCode className="w-3.5 h-3.5" /> Draw Boundary
            </>
          )}
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onResetDefault}
          className="rounded-xl text-xs font-semibold border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5"
        >
          <RotateCw className="w-3.5 h-3.5 text-slate-400" /> Reset Default
        </Button>
      </div>

      {pointCount > 0 && (
        <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs">
          <span className="text-slate-500 font-medium">Clear custom vertices:</span>
          <button
            type="button"
            onClick={onClearPoints}
            className="text-red-600 hover:text-red-700 font-bold hover:underline"
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  );
};

export default RoofEditor;
