"use client";

import React from "react";
import { Receipt, Plus, Search, MoreHorizontal, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ExpensesPage() {
  const expenses = [
    { id: "EXP-890", category: "Materials", vendor: "SolarPanels India Ltd.", date: "Oct 01, 2026", amount: "₹8,50,000", status: "Approved" },
    { id: "EXP-889", category: "Logistics", vendor: "FastTrack Transports", date: "Sep 29, 2026", amount: "₹45,000", status: "Pending" },
    { id: "EXP-888", category: "Software", vendor: "AutoCAD Subscription", date: "Sep 28, 2026", amount: "₹12,500", status: "Approved" },
  ];

  return (
    <div className="p-6 lg:p-8 font-sans max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Expenses</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Track material costs, operational expenses, and vendor payouts.</p>
        </div>
        <Button className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl gap-2 shadow-md px-6 py-2">
          <Plus className="w-4 h-4" /> Log Expense
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="text-sm font-semibold text-slate-500 mb-1">Total Expenses (Month)</div>
          <div className="text-2xl font-bold text-slate-900">₹9,07,500</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="text-sm font-semibold text-slate-500 mb-1">Pending Approvals</div>
          <div className="text-2xl font-bold text-amber-600">₹45,000</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="text-sm font-semibold text-slate-500 mb-1">Largest Category</div>
          <div className="text-2xl font-bold text-[#1C64F2]">Materials</div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" placeholder="Search expenses..." className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Expense ID</th>
                <th className="px-6 py-4">Vendor / Payee</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900 flex items-center gap-2"><Receipt className="w-4 h-4 text-slate-400" /> {exp.id}</td>
                  <td className="px-6 py-4 font-medium text-slate-700">{exp.vendor}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{exp.category}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{exp.date}</td>
                  <td className="px-6 py-4 font-bold text-slate-900">{exp.amount}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${exp.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{exp.status}</span>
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