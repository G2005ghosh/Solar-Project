"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  Wrench, AlertTriangle, CheckCircle2, Clock, 
  Search, Filter, Plus, MoreHorizontal, ArrowRight,
  User, MapPin, Calendar, FileText
} from "lucide-react";

type RequestStatus = "Open" | "In Progress" | "Resolved" | "Waiting on Parts";

interface ServiceRequest {
  id: string;
  customer: string;
  address: string;
  issue: string;
  priority: "High" | "Medium" | "Low";
  status: RequestStatus;
  date: string;
  system: string;
}

const DUMMY_REQUESTS: ServiceRequest[] = [
  { id: "SR-2026-001", customer: "Alice Johnson", address: "123 Sunny Ln, Austin", issue: "Inverter offline for 24h", priority: "High", status: "Open", date: "Oct 1, 2026", system: "8.4 kW Residential" },
  { id: "SR-2026-002", customer: "TechCorp HQ", address: "800 Innovation Dr", issue: "Panel cleaning needed", priority: "Low", status: "In Progress", date: "Sep 28, 2026", system: "150 kW Commercial" },
  { id: "SR-2026-003", customer: "Bob Smith", address: "45 County Rd, Bastrop", issue: "Annual inspection & diagnostic", priority: "Medium", status: "Resolved", date: "Sep 25, 2026", system: "24 kW Agricultural" },
  { id: "SR-2026-004", customer: "Diana Prince", address: "789 Horizon Blvd", issue: "Microinverter #4 reporting error", priority: "Medium", status: "Waiting on Parts", date: "Oct 2, 2026", system: "12 kW Residential" },
];

const METRICS = [
  { title: "Open Tickets", value: "12", icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-500/10" },
  { title: "In Progress", value: "8", icon: Wrench, color: "text-blue-500", bg: "bg-blue-500/10" },
  { title: "Resolved (30d)", value: "45", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { title: "Avg. Resolution", value: "4.2 days", icon: Clock, color: "text-indigo-500", bg: "bg-indigo-500/10" },
];

export default function ServiceRequestsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("All");

  const filteredRequests = DUMMY_REQUESTS.filter(req => 
    (filterStatus === "All" || req.status === filterStatus) &&
    (req.customer.toLowerCase().includes(searchQuery.toLowerCase()) || req.id.toLowerCase().includes(searchQuery.toLowerCase()) || req.issue.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getStatusStyle = (status: RequestStatus) => {
    switch (status) {
      case "Open": return "bg-red-500/10 text-red-600 border-red-500/20 dark:text-red-400";
      case "In Progress": return "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-400";
      case "Resolved": return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400";
      case "Waiting on Parts": return "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400";
      default: return "bg-slate-500/10 text-slate-500 border-slate-500/20";
    }
  };

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case "High": return "text-red-500";
      case "Medium": return "text-amber-500";
      case "Low": return "text-emerald-500";
      default: return "text-slate-500";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans">
      
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8"
      >
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tight">
            Service Requests
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm md:text-base">
            Manage O&M (Operations & Maintenance) support tickets and field dispatches.
          </p>
        </div>
        
        <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25 transition-all font-semibold">
          <Plus className="w-5 h-5" />
          <span>New Ticket</span>
        </button>
      </motion.div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {METRICS.map((metric, i) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4"
          >
            <div className={`p-4 rounded-xl flex-shrink-0 ${metric.bg} ${metric.color}`}>
              <metric.icon className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">{metric.title}</h3>
              <p className="text-2xl font-bold text-slate-800 dark:text-white mt-1">{metric.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
      >
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search tickets or customers..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all dark:text-white"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
            {["All", "Open", "In Progress", "Waiting on Parts", "Resolved"].map(status => (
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

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                <th className="p-5">Ticket Info</th>
                <th className="p-5">Customer & Location</th>
                <th className="p-5">Issue Description</th>
                <th className="p-5">Status</th>
                <th className="p-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {filteredRequests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors group">
                  <td className="p-5">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-slate-900 dark:text-white">{req.id}</span>
                      <AlertTriangle className={`w-3.5 h-3.5 ${getPriorityStyle(req.priority)}`} />
                    </div>
                    <div className="flex items-center text-xs text-slate-500 dark:text-slate-400">
                      <Calendar className="w-3 h-3 mr-1" /> {req.date}
                    </div>
                  </td>
                  <td className="p-5">
                    <div className="font-medium text-slate-900 dark:text-white flex items-center gap-2 mb-1">
                      <User className="w-3.5 h-3.5 text-slate-400" /> {req.customer}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5" /> {req.address}
                    </div>
                  </td>
                  <td className="p-5">
                    <div className="text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">{req.issue}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">System: {req.system}</div>
                  </td>
                  <td className="p-5">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusStyle(req.status)}`}>
                      {req.status}
                    </span>
                  </td>
                  <td className="p-5 text-right">
                    <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                      View <ArrowRight className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
