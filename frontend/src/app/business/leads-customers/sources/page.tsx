"use client";

import React, { useState } from "react";
import { motion, type Variants } from "framer-motion";
import { ArrowLeft, Users, MousePointerClick, TrendingUp, Filter, Download, Sparkles, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const sourceData = [
  { name: "Rooftop Calc", leads: 450, converted: 120, rate: "26.6%", color: "#3B82F6", trend: "+8.2%" },
  { name: "Facebook Ads", leads: 320, converted: 45, rate: "14.0%", color: "#6366F1", trend: "+3.1%" },
  { name: "Organic Search", leads: 280, converted: 60, rate: "21.4%", color: "#10B981", trend: "+15.4%" },
  { name: "Referrals", leads: 150, converted: 80, rate: "53.3%", color: "#F59E0B", trend: "+22.0%" },
  { name: "Direct", leads: 90, converted: 15, rate: "16.6%", color: "#8B5CF6", trend: "-2.1%" },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: { value: number; payload: { converted: number; rate: string; name: string; color: string } }[];
  label?: string;
}

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white/95 backdrop-blur-lg p-5 rounded-2xl shadow-2xl shadow-slate-200/60 border border-slate-100 min-w-[180px]">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: data.color }} />
          <p className="font-extrabold text-slate-900 text-sm">{data.name}</p>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 font-medium">Leads</span>
            <span className="font-bold text-slate-900">{payload[0].value.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 font-medium">Converted</span>
            <span className="font-bold text-slate-900">{data.converted}</span>
          </div>
          <div className="pt-2 mt-1 border-t border-slate-100 flex justify-between text-sm">
            <span className="text-emerald-600 font-semibold">Conv. Rate</span>
            <span className="font-extrabold text-emerald-600">{data.rate}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function LeadSourcesPage() {
  const [timeframe, setTimeframe] = useState("Last 30 Days");

  const totalLeads = sourceData.reduce((s, d) => s + d.leads, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 p-6 lg:p-10 font-sans pb-24">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="max-w-7xl mx-auto space-y-8"
      >
        {/* Header */}
        <motion.div variants={item} className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <Link
              href="/business/leads-customers/leads"
              className="w-11 h-11 flex items-center justify-center rounded-2xl bg-white border border-slate-200/80 text-slate-500 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all shadow-sm"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Lead Sources</h1>
              <p className="text-slate-500 mt-0.5 text-sm font-medium">Track where your highest quality leads are coming from.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="appearance-none pl-10 pr-8 py-2.5 rounded-full bg-white border border-slate-200 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-300 cursor-pointer shadow-sm hover:shadow transition-shadow"
              >
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
                <option>This Quarter</option>
                <option>Year to Date</option>
              </select>
              <Filter className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <button
              onClick={() => {
                const header = "Channel Name,Total Leads,Customers,Conversion Rate,Trend\n";
                const rows = sourceData.map(s => `${s.name},${s.leads},${s.converted},${s.rate},${s.trend}`).join("\n");
                const csv = header + rows;
                const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `ApnaSolar_Lead_Sources_${timeframe.replace(/\s+/g, "_")}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold transition-all shadow-lg shadow-blue-500/25 text-sm hover:-translate-y-0.5"
            >
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        </motion.div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <motion.div
            variants={item}
            className="relative bg-white rounded-[28px] p-7 shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/5 to-transparent rounded-full -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-500" />
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-5 shadow-lg shadow-blue-500/20">
                <Users className="w-5 h-5 text-white" />
              </div>
              <p className="text-slate-500 font-semibold text-sm">Total Leads Generated</p>
              <h3 className="text-4xl font-extrabold text-slate-900 mt-1.5 tracking-tight">{totalLeads.toLocaleString("en-IN")}</h3>
              <div className="flex items-center gap-1.5 mt-3">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold">
                  <ArrowUpRight className="w-3 h-3" /> +12.5%
                </span>
                <span className="text-slate-400 text-xs font-medium">from last period</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={item}
            className="relative bg-white rounded-[28px] p-7 shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/5 to-transparent rounded-full -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-500" />
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center mb-5 shadow-lg shadow-indigo-500/20">
                <MousePointerClick className="w-5 h-5 text-white" />
              </div>
              <p className="text-slate-500 font-semibold text-sm">Top Performing Source</p>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-1.5 tracking-tight">Rooftop Calc</h3>
              <p className="text-slate-400 text-sm font-medium mt-3">Drove 35% of all traffic</p>
            </div>
          </motion.div>

          <motion.div
            variants={item}
            className="relative bg-white rounded-[28px] p-7 shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-full -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-500" />
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center mb-5 shadow-lg shadow-emerald-500/20">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <p className="text-slate-500 font-semibold text-sm">Best Conversion Rate</p>
              <h3 className="text-4xl font-extrabold text-slate-900 mt-1.5 tracking-tight">53.3%</h3>
              <p className="text-slate-400 text-sm font-medium mt-3">From &quot;Referrals&quot; channel</p>
            </div>
          </motion.div>
        </div>

        {/* Charts & Table Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Chart */}
          <motion.div
            variants={item}
            className="bg-white rounded-[28px] p-7 lg:p-8 shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-extrabold text-slate-900">Lead Volume by Source</h3>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{timeframe}</span>
            </div>
            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sourceData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.6} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 11, fontWeight: 600 }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(148, 163, 184, 0.08)", radius: 8 }} />
                  <Bar dataKey="leads" radius={[10, 10, 4, 4]} maxBarSize={48}>
                    {sourceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Breakdown Table */}
          <motion.div
            variants={item}
            className="bg-white rounded-[28px] p-7 lg:p-8 shadow-sm border border-slate-100 hover:shadow-md transition-shadow overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-extrabold text-slate-900">Source Breakdown</h3>
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full">
                <Sparkles className="w-3 h-3" /> Live
              </div>
            </div>
            <div className="flex-1 overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wider text-slate-400 font-bold border-b border-slate-100">
                    <th className="pb-4 pr-4">Channel Name</th>
                    <th className="pb-4 px-4 text-right">Total Leads</th>
                    <th className="pb-4 px-4 text-right">Customers</th>
                    <th className="pb-4 px-4 text-right">Conv. Rate</th>
                    <th className="pb-4 pl-4 text-right">Trend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {sourceData.map((source, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 transition-colors group cursor-pointer">
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-3.5 h-3.5 rounded-full ring-2 ring-offset-2 ring-offset-white" style={{ backgroundColor: source.color, boxShadow: `0 0 8px ${source.color}40` }} />
                          <span className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{source.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right font-semibold text-slate-600 tabular-nums">
                        {source.leads.toLocaleString("en-IN")}
                      </td>
                      <td className="py-4 px-4 text-right font-semibold text-slate-600 tabular-nums">
                        {source.converted}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                          {source.rate}
                        </span>
                      </td>
                      <td className="py-4 pl-4 text-right">
                        <span className={`inline-flex items-center gap-1 text-xs font-bold ${source.trend.startsWith("+") ? "text-emerald-600" : "text-rose-500"}`}>
                          <ArrowUpRight className={`w-3 h-3 ${source.trend.startsWith("-") ? "rotate-90" : ""}`} />
                          {source.trend}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Progress bar footer */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Channel Share</p>
              <div className="flex rounded-full overflow-hidden h-2.5 bg-slate-100">
                {sourceData.map((source, idx) => (
                  <div
                    key={idx}
                    className="h-full transition-all duration-700"
                    style={{
                      width: `${(source.leads / totalLeads) * 100}%`,
                      backgroundColor: source.color,
                    }}
                    title={`${source.name}: ${((source.leads / totalLeads) * 100).toFixed(1)}%`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
                {sourceData.map((source, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: source.color }} />
                    {source.name} ({((source.leads / totalLeads) * 100).toFixed(0)}%)
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

        </div>
      </motion.div>
    </div>
  );
}