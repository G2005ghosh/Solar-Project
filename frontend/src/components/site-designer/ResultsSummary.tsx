'use client';

import React from 'react';
import { useDesignerStore } from '../../store/designerStore';

export const ResultsSummary = () => {
  const { calculations } = useDesignerStore();
  
  return (
    <div className="space-y-4">      
      <div className="flex justify-between items-center bg-blue-50 p-4 rounded-lg border border-blue-100">
        <span className="text-sm text-blue-900 font-medium">Estimated Capacity</span>
        <span className="font-bold text-lg text-blue-700">{calculations.systemCapacityKw.toFixed(2)} kWp</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-3 border rounded-lg bg-white">
          <div className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Total Panels</div>
          <div className="font-bold text-gray-800 text-lg mt-1">{calculations.totalPanels}</div>
        </div>

        <div className="p-3 border rounded-lg bg-white">
          <div className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Yearly Gen.</div>
          <div className="font-bold text-gray-800 text-lg mt-1">{calculations.estimatedYearlyGenerationKwh.toFixed(0)} kWh</div>
        </div>
      </div>

      <div className="flex justify-between items-center bg-green-50 p-4 rounded-lg border border-green-100 mt-2">
        <div className="flex flex-col">
          <span className="text-sm text-green-900 font-medium">Est. Yearly Savings</span>
          <span className="text-xs text-green-700 mt-1">Based on local tariffs</span>
        </div>
        <span className="font-bold text-2xl text-green-700">₹{calculations.estimatedYearlySavings.toFixed(0)}</span>
      </div>
    </div>
  );
};

export default ResultsSummary;
