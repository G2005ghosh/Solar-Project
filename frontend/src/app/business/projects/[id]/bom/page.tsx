"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Package, Truck, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function BOMPage() {
  const [isExporting, setIsExporting] = useState(false);

  const materials = [
    { id: 1, name: "Q-Cells Q.PEAK DUO 400W Panels", qty: 24, status: "Delivered", icon: Package },
    { id: 2, name: "SolarEdge Energy Hub Inverter", qty: 1, status: "In Transit", icon: Truck },
    { id: 3, name: "IronRidge XR100 Rails (14')", qty: 12, status: "Delivered", icon: Package },
    { id: 4, name: "Enphase IQ Battery 5P", qty: 2, status: "Backordered", icon: AlertCircle },
  ];

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert("BOM Exported successfully as CSV!");
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4">
      <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Bill of Materials</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track the exact parts needed for this installation.</p>
          </div>
          <button 
            onClick={handleExport}
            disabled={isExporting}
            className="px-5 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold transition-colors hover:bg-blue-100 dark:hover:bg-blue-500/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isExporting ? <><Loader2 className="w-4 h-4 animate-spin" /> Exporting...</> : 'Export BOM'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="pb-4 font-semibold text-slate-500 text-sm">Material / Part</th>
                <th className="pb-4 font-semibold text-slate-500 text-sm">Quantity</th>
                <th className="pb-4 font-semibold text-slate-500 text-sm">Status</th>
              </tr>
            </thead>
            <tbody>
              {materials.map((item, idx) => (
                <tr key={item.id} className="border-b border-slate-100 dark:border-slate-800/50 last:border-0">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
                        <item.icon className="w-5 h-5 text-slate-500" />
                      </div>
                      <span className="font-bold text-slate-900 dark:text-white">{item.name}</span>
                    </div>
                  </td>
                  <td className="py-4 font-medium text-slate-600 dark:text-slate-300">{item.qty} units</td>
                  <td className="py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                      item.status === 'Delivered' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10' :
                      item.status === 'In Transit' ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/10' :
                      'bg-amber-50 text-amber-600 dark:bg-amber-500/10'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
