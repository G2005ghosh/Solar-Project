"use client";

import React, { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Wrench, AlertTriangle, CheckCircle2, Clock, 
  Search, Plus, Trash2,
  User, MapPin, Calendar, ChevronDown, Check, PhoneCall, ShieldCheck, ExternalLink
} from "lucide-react";
import Link from "next/link";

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
  phone: string;
  notes: string;
}

const INITIAL_REQUESTS: ServiceRequest[] = [
  { id: "SR-2026-001", customer: "Alice Johnson", address: "123 Sunny Ln, Austin, TX", issue: "Inverter offline for 24h", priority: "High", status: "Open", date: "Oct 1, 2026", system: "8.4 kW Residential", phone: "(512) 555-0198", notes: "Customer reported red light on inverter. No production since yesterday." },
  { id: "SR-2026-002", customer: "TechCorp HQ", address: "800 Innovation Dr, Austin, TX", issue: "Panel cleaning needed", priority: "Low", status: "In Progress", date: "Sep 28, 2026", system: "150 kW Commercial", phone: "(512) 555-8832", notes: "Scheduled bi-annual cleaning. Crew dispatched." },
  { id: "SR-2026-003", customer: "Bob Smith", address: "45 County Rd, Bastrop, TX", issue: "Annual inspection & diagnostic", priority: "Medium", status: "Resolved", date: "Sep 25, 2026", system: "24 kW Agricultural", phone: "(512) 555-3421", notes: "All systems nominal. Replaced one MC4 connector." },
  { id: "SR-2026-004", customer: "Diana Prince", address: "789 Horizon Blvd, Round Rock, TX", issue: "Microinverter #4 reporting error", priority: "Medium", status: "Waiting on Parts", date: "Oct 2, 2026", system: "12 kW Residential", phone: "(512) 555-9011", notes: "RMA approved. Waiting for replacement unit to arrive from manufacturer." },
];

export default function ServiceRequestsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  React.useEffect(() => {
    let isMounted = true;
    async function loadTickets() {
      try {
        const dbTickets = await api.get<any[]>('/business/service-requests');
        if (isMounted && Array.isArray(dbTickets) && dbTickets.length > 0) {
          const mapped: ServiceRequest[] = dbTickets.map((t: any) => ({
            id: t.id,
            customer: t.title || "Solar Customer",
            address: t.address || "Sector 8, Gurugram",
            issue: t.description || t.title || "System check",
            priority: (t.priority || "Medium") as any,
            status: (t.status === 'Under Review' ? 'Open' : t.status || 'Open') as any,
            date: t.date_str || "Oct 2026",
            system: "6.5 kW Residential Rooftop",
            phone: t.phone || "+91 98765 43210",
            notes: t.description || ""
          }));
          setRequests(mapped);
          sessionStorage.setItem("apnasolar_service_requests", JSON.stringify(mapped));
          return;
        }
      } catch (err) {
        console.warn('Backend business service-requests query failed:', err);
      }

      const saved = sessionStorage.getItem("apnasolar_service_requests");
      if (saved && isMounted) {
        setRequests(JSON.parse(saved));
      } else if (isMounted) {
        setRequests(INITIAL_REQUESTS);
      }
    }

    loadTickets();
    return () => { isMounted = false; };
  }, []);

  const filteredRequests = requests.filter(req => 
    (filterStatus === "All" || req.status === filterStatus) &&
    (req.customer.toLowerCase().includes(searchQuery.toLowerCase()) || req.id.toLowerCase().includes(searchQuery.toLowerCase()) || req.issue.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleUpdateStatus = (id: string, newStatus: RequestStatus) => {
    const updated = requests.map(req => req.id === id ? { ...req, status: newStatus } : req);
    setRequests(updated);
    sessionStorage.setItem("apnasolar_service_requests", JSON.stringify(updated));
  };

  const handleDeleteTicket = (id: string) => {
    const updated = requests.filter(req => req.id !== id);
    setRequests(updated);
    sessionStorage.setItem("apnasolar_service_requests", JSON.stringify(updated));
    if (expandedRow === id) setExpandedRow(null);
  };

  const getStatusStyle = (status: RequestStatus) => {
    switch (status) {
      case "Open": return "bg-red-50 text-red-600 border-red-200 dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-400";
      case "In Progress": return "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-500/10 dark:border-blue-500/20 dark:text-blue-400";
      case "Resolved": return "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400";
      case "Waiting on Parts": return "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-400";
      default: return "bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-500/10 dark:border-slate-500/20";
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
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      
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
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Link href="/business/service-requests/amc">
            <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm transition-colors shadow-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>AMC Contracts</span>
            </button>
          </Link>
          <Link href="/business/service-requests/new">
            <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all transform hover:scale-105">
              <Plus className="w-4 h-4" />
              <span>New Ticket</span>
            </button>
          </Link>
        </div>
      </motion.div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { title: "Open Tickets", value: requests.filter(r => r.status === "Open").length, icon: AlertTriangle, color: "text-amber-500", bg: "bg-gradient-to-br from-amber-500/20 to-amber-500/5 dark:from-amber-500/20 dark:to-transparent" },
          { title: "In Progress", value: requests.filter(r => r.status === "In Progress").length, icon: Wrench, color: "text-blue-500", bg: "bg-gradient-to-br from-blue-500/20 to-blue-500/5 dark:from-blue-500/20 dark:to-transparent" },
          { title: "Resolved (30d)", value: requests.filter(r => r.status === "Resolved").length, icon: CheckCircle2, color: "text-emerald-500", bg: "bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 dark:from-emerald-500/20 dark:to-transparent" },
          { title: "Waiting on Parts", value: requests.filter(r => r.status === "Waiting on Parts").length, icon: Clock, color: "text-indigo-500", bg: "bg-gradient-to-br from-indigo-500/20 to-indigo-500/5 dark:from-indigo-500/20 dark:to-transparent" },
        ].map((metric, i) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="relative p-6 rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden group"
          >
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${metric.bg}`} />
            <div className="relative z-10 flex items-center gap-5">
              <div className={`p-4 rounded-[20px] flex-shrink-0 ${metric.bg} ${metric.color} shadow-inner`}>
                <metric.icon className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-slate-500 dark:text-slate-400 text-xs font-black uppercase tracking-widest">{metric.title}</h3>
                <p className="text-4xl font-extrabold text-slate-900 dark:text-white mt-1 tracking-tight">{metric.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
      >
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex w-full md:w-auto overflow-x-auto hide-scrollbar bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl md:rounded-full border border-slate-200/50 dark:border-slate-700/50">
            {["All", "Open", "In Progress", "Waiting on Parts", "Resolved"].map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-5 py-2.5 rounded-xl md:rounded-full text-sm font-bold transition-all whitespace-nowrap ${
                  filterStatus === status 
                    ? "bg-white text-[#1C64F2] shadow-sm dark:bg-slate-900 dark:text-blue-400" 
                    : "bg-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search tickets or customers..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 transition-all dark:text-white font-medium"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800">
              <tr className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-extrabold">
                <th className="px-8 py-5">Ticket Info</th>
                <th className="px-6 py-5">Customer & Location</th>
                <th className="px-6 py-5">Issue Description</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {filteredRequests.map((req) => (
                <React.Fragment key={req.id}>
                  <tr 
                    className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group cursor-pointer border-l-4 ${
                      req.priority === "High" ? "border-l-red-500" :
                      req.priority === "Medium" ? "border-l-amber-500" :
                      req.priority === "Low" ? "border-l-emerald-500" : "border-l-transparent"
                    } ${expandedRow === req.id ? 'bg-slate-50 dark:bg-slate-800/40' : 'border-b border-slate-100 dark:border-slate-800/50'}`} 
                    onClick={() => setExpandedRow(expandedRow === req.id ? null : req.id)}
                  >
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-slate-900 dark:text-white">{req.id}</span>
                        <AlertTriangle className={`w-3.5 h-3.5 ${getPriorityStyle(req.priority)}`} />
                      </div>
                      <div className="flex items-center text-xs font-medium text-slate-500 dark:text-slate-400">
                        <Calendar className="w-3 h-3 mr-1.5" /> {req.date}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1 text-sm">
                        <User className="w-3.5 h-3.5 text-[#1C64F2]" /> {req.customer}
                      </div>
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" /> {req.address}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">{req.issue}</div>
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">System: {req.system}</div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold border ${getStatusStyle(req.status)}`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDeleteTicket(req.id); }}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                          title="Delete Ticket"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <Link href={`/business/service-requests/${req.id}`} onClick={(e) => e.stopPropagation()}>
                          <button 
                            className="p-2 text-slate-400 hover:text-[#1C64F2] hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Open Full Ticket Page"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                        </Link>
                        <button 
                          onClick={(e) => { e.stopPropagation(); setExpandedRow(expandedRow === req.id ? null : req.id); }}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-[#1C64F2] dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all"
                        >
                          {expandedRow === req.id ? 'Close' : 'Expand'} 
                          <motion.div animate={{ rotate: expandedRow === req.id ? 180 : 0 }} transition={{ duration: 0.2 }}>
                            <ChevronDown className="w-4 h-4" />
                          </motion.div>
                        </button>
                      </div>
                    </td>
                  </tr>
                  
                  {/* Expanded Row Content */}
                  <AnimatePresence>
                    {expandedRow === req.id && (
                      <tr>
                        <td colSpan={5} className="p-0 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/10">
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="p-8 mx-8 my-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row gap-8">
                              
                              <div className="flex-1 space-y-6">
                                <div>
                                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Diagnostic Notes</h4>
                                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                                    {req.notes}
                                  </p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Contact</h4>
                                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                                      <PhoneCall className="w-4 h-4 text-slate-400" /> {req.phone}
                                    </div>
                                  </div>
                                  <div>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Priority Level</h4>
                                    <div className={`text-sm font-bold flex items-center gap-1.5 ${getPriorityStyle(req.priority)}`}>
                                      <AlertTriangle className="w-4 h-4" /> {req.priority}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="w-full md:w-64 space-y-3">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Quick Actions</h4>
                                <button 
                                  onClick={() => handleUpdateStatus(req.id, "In Progress")}
                                  disabled={req.status === "In Progress"}
                                  className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <Wrench className="w-4 h-4" /> Mark In Progress
                                </button>
                                <button 
                                  onClick={() => handleUpdateStatus(req.id, "Waiting on Parts")}
                                  disabled={req.status === "Waiting on Parts"}
                                  className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 dark:hover:bg-amber-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <Clock className="w-4 h-4" /> Waiting on Parts
                                </button>
                                <button 
                                  onClick={() => handleUpdateStatus(req.id, "Resolved")}
                                  disabled={req.status === "Resolved"}
                                  className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:hover:bg-emerald-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <Check className="w-4 h-4" /> Mark Resolved
                                </button>
                              </div>

                            </div>
                          </motion.div>
                        </td>
                      </tr>
                    )}
                  </AnimatePresence>
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}