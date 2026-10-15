'use client';

import React from 'react';
import { Check, ShieldCheck } from 'lucide-react';

export interface SolarPanelModel {
  id: string;
  brand: string;
  model: string;
  wattage: number;
  efficiency: string;
  type: string;
  warranty: string;
}

export const PANEL_CATALOG: SolarPanelModel[] = [
  {
    id: 'waaree-540',
    brand: 'Waaree Energies',
    model: '540W Mono PERC Bi-facial',
    wattage: 540,
    efficiency: '21.4%',
    type: 'Bi-facial Monocrystalline',
    warranty: '25-Year Performance Warranty'
  },
  {
    id: 'tata-550',
    brand: 'Tata Power Solar',
    model: '550W Half-Cut Mono PERC',
    wattage: 550,
    efficiency: '21.8%',
    type: 'Monocrystalline Half-Cell',
    warranty: '25-Year Linear Degradation'
  },
  {
    id: 'adani-545',
    brand: 'Adani Solar',
    model: '545W Shine Series PV Module',
    wattage: 545,
    efficiency: '21.2%',
    type: 'Mono PERC Glass-Backsheet',
    warranty: '30-Year Performance Guarantee'
  }
];

interface PanelCatalogPickerProps {
  selectedId: string;
  onSelect: (panel: SolarPanelModel) => void;
}

export const PanelCatalogPicker: React.FC<PanelCatalogPickerProps> = ({
  selectedId,
  onSelect
}) => {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
          Tier-1 Solar PV Module Spec
        </label>
        <span className="text-[10px] text-blue-600 font-semibold flex items-center gap-1">
          <ShieldCheck className="w-3 h-3" /> ALMM Approved
        </span>
      </div>

      <div className="space-y-2">
        {PANEL_CATALOG.map((panel) => {
          const isSelected = panel.id === selectedId;
          return (
            <div
              key={panel.id}
              onClick={() => onSelect(panel)}
              className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                isSelected
                  ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-500/20 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-900 text-xs">{panel.brand}</span>
                    <span className="text-[10px] px-2 py-0.2 rounded-full bg-slate-100 text-slate-600 font-medium">
                      {panel.efficiency}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium mt-0.5">{panel.model}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-black text-blue-700">{panel.wattage}W</span>
                  {isSelected && (
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                <span>{panel.type}</span>
                <span className="text-emerald-700 font-medium">{panel.warranty}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PanelCatalogPicker;
