"use client";

import React from "react";
import { PackageOpen, ExternalLink, Clock, CheckCircle2, Truck } from "lucide-react";

export default function MaterialsPage() {
  const purchaseOrders = [
    { id: "PO-2026-089", supplier: "SunPower Distributors", item: "24x Q.PEAK DUO 400W", status: "Delivered", date: "Oct 18, 2026", cost: "$4,800.00" },
    { id: "PO-2026-090", supplier: "SolarEdge Direct", item: "1x Energy Hub Inverter", status: "In Transit", date: "Oct 21, 2026", cost: "$1,250.00" },
    { id: "PO-2026-091", supplier: "IronRidge Wholesale", item: "Racking & Mounts", status: "Delivered", date: "Oct 17, 2026", cost: "$850.00" },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4">
      <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
        
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Procurement & Materials</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track purchase orders and warehouse deliveries.</p>
          </div>
          <button className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2">
            <PackageOpen className="w-4 h-4" /> New PO
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="pb-4 font-semibold text-slate-500 text-sm px-4">PO Number</th>
                <th className="pb-4 font-semibold text-slate-500 text-sm">Supplier & Items</th>
                <th className="pb-4 font-semibold text-slate-500 text-sm">Cost</th>
                <th className="pb-4 font-semibold text-slate-500 text-sm">ETA / Delivered</th>
                <th className="pb-4 font-semibold text-slate-500 text-sm">Status</th>
                <th className="pb-4 font-semibold text-slate-500 text-sm text-right px-4">Tracking</th>
              </tr>
            </thead>
            <tbody>
              {purchaseOrders.map((po) => (
                <tr key={po.id} className="border-b border-slate-100 dark:border-slate-800/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="py-4 px-4 font-bold text-blue-600 dark:text-blue-400">{po.id}</td>
                  <td className="py-4">
                    <p className="font-bold text-slate-900 dark:text-white">{po.supplier}</p>
                    <p className="text-sm text-slate-500">{po.item}</p>
                  </td>
                  <td className="py-4 font-medium text-slate-700 dark:text-slate-300">{po.cost}</td>
                  <td className="py-4 text-sm text-slate-600 dark:text-slate-400 font-medium flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" /> {po.date}
                  </td>
                  <td className="py-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      po.status === 'Delivered' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10' :
                      'bg-blue-50 text-blue-600 dark:bg-blue-500/10'
                    }`}>
                      {po.status === 'Delivered' ? <CheckCircle2 className="w-3 h-3" /> : <Truck className="w-3 h-3" />}
                      {po.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button className="text-slate-400 hover:text-blue-600 transition-colors">
                      <ExternalLink className="w-5 h-5" />
                    </button>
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
