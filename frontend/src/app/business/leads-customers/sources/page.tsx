"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Users, MousePointerClick, TrendingUp, Filter, Download } from "lucide-react";
import Link from "next/link";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const sourceData = [
  { name: "Rooftop Calc", leads: 450, converted: 120, rate: "26.6%", color: "#3B82F6" }, // blue-500
  { name: "Facebook Ads", leads: 320, converted: 45, rate: "14.0%", color: "#6366F1" }, // indigo-500
  { name: "Organic Search", leads: 280, converted: 60, rate: "21.4%", color: "#10B981" }, // emerald-500
  { name: "Referrals", leads: 150, converted: 80, rate: "53.3%", color: "#F59E0B" }, // amber-500
  { name: "Direct", leads: 90, converted: 15, rate: "16.6%", color: "#8B5CF6" } // violet-500
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: { value: number; payload: { converted: number; rate: string } }[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700">
        <p className="font-bold text-slate-900 dark:text-white mb-2">{label}</p>
        <div className="space-y-1">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Total Leads: <span className="font-bold text-slate-900 dark:text-white">{payload[0].value}</span>
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Converted: <span className="font-bold text-slate-900 dark:text-white">{payload[0].payload.converted}</span>
          </p>
          <p className="text-sm text-emerald-600 dark:text-emerald-400 font-semibold mt-2 border-t border-slate-100 dark:border-slate-700 pt-2">
            Conversion Rate: {payload[0].payload.rate}
          </p>
        </div>
      </div>
    );
  }
  return null;
};

export default function LeadSourcesPage() {
  const [timeframe, setTimeframe] = useState("Last 30 Days");

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/business/leads-customers/leads" className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Lead Sources</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm font-medium">Track where your highest quality leads are coming from.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <select 
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="appearance-none pl-10 pr-10 py-2.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-300 outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
              >
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
                <option>This Quarter</option>
                <option>Year to Date</option>
              </select>
              <Filter className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <button className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all shadow-lg shadow-blue-500/25 text-sm">
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
            <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">Total Leads Generated</p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-1">1,290</h3>
            <p className="text-emerald-500 text-sm font-bold mt-2">+12.5% from last period</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
            <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mb-4">
              <MousePointerClick className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">Top Performing Source</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">Rooftop Calc</h3>
            <p className="text-slate-500 text-sm font-medium mt-2">Drove 35% of all traffic</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
            <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">Best Conversion Rate</p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-1">53.3%</h3>
            <p className="text-slate-500 text-sm font-medium mt-2">From &quot;Referrals&quot; channel</p>
          </motion.div>
        </div>

        {/* Charts & Table Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Chart */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-8">Lead Volume by Source</h3>
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sourceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }} />
                  <Bar dataKey="leads" radius={[6, 6, 0, 0]} maxBarSize={50}>
                    {sourceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Breakdown Table */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Source Breakdown</h3>
            <div className="flex-1 overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="pb-4 pr-4">Channel Name</th>
                    <th className="pb-4 px-4 text-right">Total Leads</th>
                    <th className="pb-4 px-4 text-right">Customers</th>
                    <th className="pb-4 pl-4 text-right">Conv. Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                  {sourceData.map((source, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: source.color }} />
                          <span className="font-bold text-slate-900 dark:text-white">{source.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right font-medium text-slate-600 dark:text-slate-300">
                        {source.leads}
                      </td>
                      <td className="py-4 px-4 text-right font-medium text-slate-600 dark:text-slate-300">
                        {source.converted}
                      </td>
                      <td className="py-4 pl-4 text-right">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {source.rate}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}