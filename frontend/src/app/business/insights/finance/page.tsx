"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { IndianRupee, TrendingUp, ArrowUpRight, ArrowDownRight, Wallet, PieChart, Download, Filter } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function FinanceInsightsPage() {
  const metrics = [
    { title: "Total Revenue (YTD)", value: "₹2.4Cr", trend: "+15.2%", up: true, icon: IndianRupee, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Net Profit Margin", value: "24.5%", trend: "+2.1%", up: true, icon: PieChart, color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Operating Expenses", value: "₹45.2L", trend: "-5.4%", up: false, icon: Wallet, color: "text-amber-600", bg: "bg-amber-50" },
    { title: "Cash Flow", value: "₹82.5L", trend: "+8.4%", up: true, icon: TrendingUp, color: "text-indigo-600", bg: "bg-indigo-50" },
  ];

  return (
    <div className="p-6 lg:p-8 font-sans max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Financial Insights</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">High-level financial performance and revenue analytics.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2 rounded-xl border-slate-200"><Filter className="w-4 h-4" /> Filter</Button>
          <Button className="bg-[#1C64F2] hover:bg-blue-700 text-white rounded-xl gap-2 shadow-md shadow-blue-500/20"><Download className="w-4 h-4" /> Export Report</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card className="rounded-2xl border-slate-200/60 shadow-sm">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className={`w-12 h-12 rounded-xl ${m.bg} ${m.color} flex items-center justify-center`}>
                    <m.icon className="w-6 h-6" />
                  </div>
                  <span className={`flex items-center text-xs font-bold px-2.5 py-1 rounded-full ${m.up ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                    {m.up ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                    {m.trend}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-500">{m.title}</h3>
                <p className="text-2xl font-bold text-slate-900 mt-1">{m.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 rounded-3xl border-slate-200/60 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Revenue vs Expenses (Monthly)</h3>
          <div className="h-64 flex items-end justify-between gap-2 px-2">
            {[40, 55, 35, 60, 75, 45, 80, 95, 65, 85, 100, 70].map((h, i) => (
              <div key={i} className="w-full bg-slate-100 rounded-t-lg relative group">
                <div className="absolute bottom-0 w-full bg-[#1C64F2] rounded-t-lg transition-all duration-500" style={{ height: `${h}%` }}></div>
                <div className="absolute bottom-0 w-full bg-amber-400 rounded-t-lg opacity-80" style={{ height: `${h * 0.4}%` }}></div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-xs font-bold text-slate-400 px-2">
            <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
          </div>
        </Card>

        <Card className="rounded-3xl border-slate-200/60 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Revenue by Source</h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2"><span className="font-semibold text-slate-700">Residential EPC</span><span className="font-bold">65%</span></div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-[#1C64F2] w-[65%] rounded-full"></div></div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2"><span className="font-semibold text-slate-700">Commercial EPC</span><span className="font-bold">25%</span></div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-indigo-500 w-[25%] rounded-full"></div></div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2"><span className="font-semibold text-slate-700">O&M Contracts (AMC)</span><span className="font-bold">10%</span></div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-emerald-500 w-[10%] rounded-full"></div></div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}