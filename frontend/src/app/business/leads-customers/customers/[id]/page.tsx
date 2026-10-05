"use client";

import React, { use } from "react";
import { motion } from "framer-motion";
import { 
  ArrowLeft, Mail, Phone, MapPin, Zap, 
  FileText, Settings, ShieldCheck
} from "lucide-react";
import Link from "next/link";

export default function CustomerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const customerId = resolvedParams.id;

  // Mock data for the specific customer
  const customer = {
    id: customerId,
    name: "Dr. Arvind Gupta",
    status: "Active Installation",
    email: "dr.gupta@medclinic.in",
    phone: "+91 98450 12389",
    city: "Gurugram",
    roofArea: "2,500 sq.ft",
    estKw: "12.5 kWp",
    contractDate: "Oct 15, 2026",
    amcActive: true
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/business/leads-customers/customers" className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{customer.name}</h1>
                <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-600 dark:bg-blue-500/10 dark:border-blue-500/20 text-xs font-bold uppercase tracking-wider">
                  {customer.status}
                </span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mt-1">Customer ID: {customer.id} • Converted {customer.contractDate}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold transition-all shadow-md">
              <Settings className="w-4 h-4" /> Manage Project
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Details */}
          <div className="lg:col-span-1 space-y-6">
            
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Contact Info</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Email Address</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{customer.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Phone Number</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{customer.phone}</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Project Specs</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/30">
                  <Zap className="w-6 h-6 text-blue-600 mb-2" />
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">System Size</p>
                  <p className="text-lg font-bold text-blue-700 dark:text-blue-400">{customer.estKw}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                  <MapPin className="w-6 h-6 text-slate-500 mb-2" />
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Location</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{customer.city}</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Customer Lifecycle */}
          <div className="lg:col-span-2">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800 h-full">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Customer Lifecycle</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-6 rounded-[24px] border border-slate-200 dark:border-slate-700 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">Active AMC Contract</h4>
                    <p className="text-sm text-slate-500 mt-1">Valid until Oct 2027</p>
                  </div>
                </div>
                <div className="p-6 rounded-[24px] border border-slate-200 dark:border-slate-700 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center shrink-0">
                    <FileText className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">Invoices</h4>
                    <p className="text-sm text-slate-500 mt-1">2 Paid, 0 Pending</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
}
