"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldCheck, Calendar, Users, DollarSign, Search, Plus, 
  ArrowLeft, Trash2, CheckCircle2, AlertTriangle, 
  ChevronDown, MapPin, PhoneCall, FileText, Wrench
} from "lucide-react";
import Link from "next/link";

const INITIAL_AMC_CONTRACTS = [
  { id: "AMC-1042", customer: "Alice Johnson", address: "123 Sunny Ln, Austin, TX", phone: "(512) 555-0198", plan: "Gold Tier (Bi-Annual)", status: "Active", cycle: "Yearly", nextService: "Nov 15, 2026", value: "$499/yr", terms: "Includes 2 panel cleanings and 1 full inverter diagnostic per year." },
  { id: "AMC-1043", customer: "TechCorp HQ", address: "800 Innovation Dr, Austin, TX", phone: "(512) 555-8832", plan: "Enterprise O&M", status: "Active", cycle: "Monthly", nextService: "Oct 10, 2026", value: "$1,200/mo", terms: "24/7 priority dispatch. Monthly system output audits and automated cleaning." },
  { id: "AMC-1044", customer: "Bob Smith", address: "45 County Rd, Bastrop, TX", phone: "(512) 555-3421", plan: "Basic Inspection", status: "Expiring Soon", cycle: "Yearly", nextService: "Oct 20, 2026", value: "$199/yr", terms: "Annual visual inspection and wire-check. No cleaning included." },
  { id: "AMC-1045", customer: "Diana Prince", address: "789 Horizon Blvd, Round Rock, TX", phone: "(512) 555-9011", plan: "Gold Tier (Bi-Annual)", status: "Expired", cycle: "Yearly", nextService: "Past Due", value: "$499/yr", terms: "Includes 2 panel cleanings and 1 full inverter diagnostic per year." },
];

export default function AMCPage() {
  const [contracts, setContracts] = useState(INITIAL_AMC_CONTRACTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  // Sync with sessionStorage on mount
  React.useEffect(() => {
    Promise.resolve().then(() => {
      const saved = sessionStorage.getItem("apnasolar_amc_contracts");
      if (saved) {
        setContracts(JSON.parse(saved));
      } else {
        sessionStorage.setItem("apnasolar_amc_contracts", JSON.stringify(INITIAL_AMC_CONTRACTS));
      }
    });
  }, []);

  const filteredContracts = contracts.filter(c => 
    c.customer.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteContract = (id: string) => {
    const updated = contracts.filter(c => c.id !== id);
    setContracts(updated);
    sessionStorage.setItem("apnasolar_amc_contracts", JSON.stringify(updated));
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Active": return "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400";
      case "Expiring Soon": return "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-400";
      case "Expired": return "bg-red-50 text-red-600 border-red-200 dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-400";
      default: return "bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-500/10 dark:border-slate-500/20";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <Link href="/business/service-requests" className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Service Requests
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tight">
              Maintenance Contracts
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm md:text-base">
              Manage recurring AMC agreements, upcoming inspections, and field service schedules.
            </p>
          </div>
          <Link href="/business/service-requests/amc/new">
            <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all transform hover:scale-105">
              <Plus className="w-4 h-4" />
              <span>New Contract</span>
            </button>
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { title: "Active Contracts", value: "142", icon: ShieldCheck, color: "text-[#1C64F2]", bg: "bg-blue-500/10" },
          { title: "Upcoming Services", value: "18", icon: Calendar, color: "text-amber-500", bg: "bg-amber-500/10" },
          { title: "Expiring (30d)", value: "5", icon: AlertTriangle, color: "text-red-500", bg: "bg-red-500/10" },
          { title: "Monthly Recurring", value: "$18.4K", icon: DollarSign, color: "text-emerald-500", bg: "bg-emerald-500/10" },
        ].map((metric, i) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow flex items-center gap-5"
          >
            <div className={`p-4 rounded-2xl flex-shrink-0 ${metric.bg} ${metric.color}`}>
              <metric.icon className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider">{metric.title}</h3>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">{metric.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="max-w-7xl mx-auto bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
      >
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search contracts or customers..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 transition-all dark:text-white font-medium"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-extrabold">
                <th className="px-8 py-5">Customer & Contract ID</th>
                <th className="px-6 py-5">Plan Details</th>
                <th className="px-6 py-5">Next Service</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {filteredContracts.map((contract) => (
                <React.Fragment key={contract.id}>
                  <tr 
                    className={`hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors group cursor-pointer ${expandedRow === contract.id ? 'bg-slate-50 dark:bg-slate-800/30' : ''}`}
                    onClick={() => setExpandedRow(expandedRow === contract.id ? null : contract.id)}
                  >
                    <td className="px-8 py-5">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1 text-sm">
                        <Users className="w-3.5 h-3.5 text-[#1C64F2]" /> {contract.customer}
                      </div>
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        ID: {contract.id}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">{contract.plan}</div>
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{contract.cycle} &bull; {contract.value}</div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center text-sm font-semibold text-slate-900 dark:text-white">
                        <Calendar className="w-4 h-4 mr-2 text-slate-400" /> {contract.nextService}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold border ${getStatusStyle(contract.status)}`}>
                        {contract.status === "Active" && <CheckCircle2 className="w-3 h-3 mr-1" />}
                        {contract.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDeleteContract(contract.id); }}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors"
                          title="Delete Contract"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); setExpandedRow(expandedRow === contract.id ? null : contract.id); }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-[#1C64F2] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-colors"
                        >
                          {expandedRow === contract.id ? 'Close' : 'View'} 
                          <motion.div animate={{ rotate: expandedRow === contract.id ? 180 : 0 }} transition={{ duration: 0.2 }}>
                            <ChevronDown className="w-4 h-4" />
                          </motion.div>
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Expanded Row Content */}
                  <AnimatePresence>
                    {expandedRow === contract.id && (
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
                                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Contract Coverage</h4>
                                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                                    {contract.terms}
                                  </p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Contact</h4>
                                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                                      <PhoneCall className="w-4 h-4 text-slate-400" /> {contract.phone}
                                    </div>
                                  </div>
                                  <div>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Address</h4>
                                    <div className={`text-sm font-bold flex items-center gap-1.5 text-slate-900 dark:text-white`}>
                                      <MapPin className="w-4 h-4 text-slate-400" /> {contract.address}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="w-full md:w-64 space-y-3">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Contract Actions</h4>
                                <button className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 transition-colors">
                                  <Wrench className="w-4 h-4" /> Dispatch Tech Now
                                </button>
                                <button className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:hover:bg-emerald-900/50 transition-colors">
                                  <FileText className="w-4 h-4" /> View Full Contract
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