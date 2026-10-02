'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  FileText, 
  Download, 
  TrendingDown, 
  CreditCard, 
  ArrowUpRight, 
  CheckCircle2, 
  Calendar,
  Sparkles,
  Receipt
} from "lucide-react";

export default function Payments() {
  const invoices = [
    { id: "INV-2026-09", date: "Sep 01, 2026", utilityBilled: "₹0.00", solarSaved: "₹12,450", unitsExported: "410 kWh", status: "100% Offset" },
    { id: "INV-2026-08", date: "Aug 01, 2026", utilityBilled: "₹0.00", solarSaved: "₹13,120", unitsExported: "435 kWh", status: "100% Offset" },
    { id: "INV-2026-07", date: "Jul 01, 2026", utilityBilled: "₹840.00", solarSaved: "₹15,600", unitsExported: "490 kWh", status: "Paid via Net-Meter" },
    { id: "INV-2026-06", date: "Jun 01, 2026", utilityBilled: "₹0.00", solarSaved: "₹16,200", unitsExported: "520 kWh", status: "100% Offset" },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Modern Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" /> DISCOM Net-Metering Ledger
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Billing & Solar ROI Savings</h1>
          <p className="text-slate-500 text-sm mt-1">Audit bi-directional grid export credits, monthly statements, and overall solar payback progress.</p>
        </div>

        <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm text-xs font-bold gap-2">
          <Download className="w-4 h-4" /> Download Annual Tax Summary
        </Button>
      </div>

      {/* Main KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Month Net Bill</span>
              <Receipt className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="text-4xl font-extrabold text-slate-900">₹0.00</div>
            <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1 mt-2">
              <TrendingDown className="w-4 h-4" /> 100% electricity bill offset by solar
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 mt-4 text-xs text-slate-400">
            DISCOM Account: <strong>102938475</strong> (Domestic LT)
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-2xl shadow-md p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-blue-200 uppercase tracking-wider">Total Solar Returns</span>
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div className="text-4xl font-extrabold">₹1,42,850</div>
            <p className="text-xs text-blue-100 mt-2 font-medium">
              Achieved 42% system capital recovery in 2.3 years
            </p>
          </div>
          <div className="pt-4 border-t border-blue-500/40 mt-4 text-xs text-blue-100 flex justify-between">
            <span>Projected Payback:</span>
            <strong>3.4 Years Remaining</strong>
          </div>
        </Card>

        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Cumulative Export Credits</span>
              <CheckCircle2 className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-4xl font-extrabold text-slate-900">1,865 <span className="text-lg font-normal text-slate-400">kWh</span></div>
            <p className="text-xs text-slate-500 mt-2 font-medium">
              Surplus green units credited for bank adjustment
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 mt-4 text-xs text-slate-400">
            Next DISCOM Settlement: <strong>March 31, 2027</strong>
          </div>
        </Card>
      </div>

      {/* Monthly Statements Table */}
      <Card className="bg-white border-slate-200/80 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Historical Net-Metering Statements</h3>
            <p className="text-xs text-slate-500 mt-0.5">Verified statements generated following monthly DISCOM meter readings</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50/80 text-slate-500 text-xs uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Billing Period</th>
                <th className="px-6 py-4">Units Exported</th>
                <th className="px-6 py-4">Solar Savings</th>
                <th className="px-6 py-4">Utility Charged</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Statement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-900">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <div>{inv.date}</div>
                        <div className="text-xs text-slate-400 font-mono font-normal">{inv.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700">{inv.unitsExported}</td>
                  <td className="px-6 py-4 font-bold text-emerald-600">{inv.solarSaved}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{inv.utilityBilled}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="ghost" size="sm" className="h-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 font-semibold gap-1 rounded-lg">
                      <Download className="w-3.5 h-3.5" /> PDF
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
