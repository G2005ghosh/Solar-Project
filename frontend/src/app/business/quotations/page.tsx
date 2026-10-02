"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  FileText, Plus, Search, Filter, Download, Send, 
  MoreHorizontal, ArrowUpRight, DollarSign, 
  CheckCircle2, Clock, FileEdit, Trash2 
} from "lucide-react";

// Types
type QuoteStatus = "Draft" | "Sent" | "Accepted" | "Expired" | "Rejected";

interface Quote {
  id: string;
  customer: string;
  project: string;
  amount: number;
  status: QuoteStatus;
  date: string;
  expiry: string;
  systemSize: string;
}

// Dummy Data
const DUMMY_QUOTES: Quote[] = [
  { id: "QT-2026-001", customer: "Alice Johnson", project: "Residential Roof", amount: 22500, status: "Sent", date: "Oct 01, 2026", expiry: "Oct 15, 2026", systemSize: "10 kW" },
  { id: "QT-2026-002", customer: "Bob Smith", project: "Ground Mount Array", amount: 18000, status: "Accepted", date: "Sep 28, 2026", expiry: "Oct 12, 2026", systemSize: "8 kW" },
  { id: "QT-2026-003", customer: "Charlie Davis", project: "Commercial Warehouse", amount: 145000, status: "Draft", date: "Oct 02, 2026", expiry: "Oct 30, 2026", systemSize: "50 kW" },
  { id: "QT-2026-004", customer: "Diana Prince", project: "Solar Carport", amount: 35000, status: "Expired", date: "Sep 01, 2026", expiry: "Sep 15, 2026", systemSize: "15 kW" },
  { id: "QT-2026-005", customer: "Ethan Hunt", project: "Residential Roof", amount: 12000, status: "Rejected", date: "Sep 10, 2026", expiry: "Sep 24, 2026", systemSize: "5 kW" },
];

const METRICS = [
  { title: "Total Quotes Generated", value: "142", trend: "+12% this month", icon: FileText, color: "text-blue-500", bg: "bg-blue-500/10" },
  { title: "Value Proposed", value: "$1.2M", trend: "+$250k this month", icon: DollarSign, color: "text-indigo-500", bg: "bg-indigo-500/10" },
  { title: "Accepted Quotes", value: "85", trend: "+5% conversion", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { title: "Pending Responses", value: "24", trend: "Needs follow-up", icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
];

export default function QuotationsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("All");

  const filteredQuotes = DUMMY_QUOTES.filter(quote => 
    (filterStatus === "All" || quote.status === filterStatus) &&
    (quote.customer.toLowerCase().includes(searchQuery.toLowerCase()) || quote.id.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getStatusStyle = (status: QuoteStatus) => {
    switch (status) {
      case "Accepted": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "Sent": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "Draft": return "bg-slate-500/10 text-slate-500 border-slate-500/20 dark:text-slate-400";
      case "Expired": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "Rejected": return "bg-red-500/10 text-red-500 border-red-500/20";
      default: return "bg-slate-500/10 text-slate-500 border-slate-500/20";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans">
      
      {/* Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8"
      >
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tight">
            Quotations
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm md:text-base">
            Create, manage, and track customer proposals and quotes.
          </p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all shadow-sm">
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export</span>
          </button>
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25 transition-all">
            <Plus className="w-5 h-5" />
            <span className="font-semibold">New Quote</span>
          </button>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {METRICS.map((metric, i) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${metric.bg} ${metric.color}`}>
                <metric.icon className="w-6 h-6" />
              </div>
              <span className="flex items-center text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
                <ArrowUpRight className="w-3 h-3 mr-1" />
                {metric.trend.split(' ')[0]}
              </span>
            </div>
            <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{metric.title}</h3>
            <p className="text-2xl font-bold text-slate-800 dark:text-white">{metric.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Content Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
      >
        {/* Toolbar */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by quote ID or customer..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all dark:text-white"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
            {["All", "Draft", "Sent", "Accepted", "Expired", "Rejected"].map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                  filterStatus === status 
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20" 
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                <th className="p-5">Quote ID / Date</th>
                <th className="p-5">Customer & Project</th>
                <th className="p-5">Amount & Size</th>
                <th className="p-5">Status</th>
                <th className="p-5">Valid Until</th>
                <th className="p-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {filteredQuotes.length > 0 ? (
                filteredQuotes.map((quote) => (
                  <tr key={quote.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors group">
                    <td className="p-5">
                      <div className="font-medium text-slate-900 dark:text-white">{quote.id}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{quote.date}</div>
                    </td>
                    <td className="p-5">
                      <div className="font-medium text-slate-900 dark:text-white">{quote.customer}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{quote.project}</div>
                    </td>
                    <td className="p-5">
                      <div className="font-medium text-slate-900 dark:text-white">{formatCurrency(quote.amount)}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{quote.systemSize}</div>
                    </td>
                    <td className="p-5">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusStyle(quote.status)}`}>
                        {quote.status}
                      </span>
                    </td>
                    <td className="p-5 text-sm text-slate-600 dark:text-slate-400">
                      {quote.expiry}
                    </td>
                    <td className="p-5">
                      <div className="flex items-center justify-end gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                        <button title="Send Email" className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors">
                          <Send className="w-4 h-4" />
                        </button>
                        <button title="Download PDF" className="p-2 text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg transition-colors">
                          <Download className="w-4 h-4" />
                        </button>
                        <button title="Edit Quote" className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-colors">
                          <FileEdit className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-500 dark:text-slate-400">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-1">No quotes found</p>
                    <p className="text-sm">Try adjusting your filters or search query.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
