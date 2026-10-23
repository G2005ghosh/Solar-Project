"use client";

import React, { use, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Mail, Phone, MapPin, Zap, 
  FileText, Settings, ShieldCheck, X, Loader2
} from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";

export default function CustomerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const customerId = resolvedParams.id;

  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [customer, setCustomer] = useState({
    id: customerId,
    name: "Loading Customer...",
    status: "Active Customer",
    email: "Loading...",
    phone: "Loading...",
    city: "Location pending",
    roofArea: "Survey Required",
    estKw: "Capacity on Survey",
    contractDate: "Recent",
    amcActive: true
  });

  useEffect(() => {
    let isMounted = true;

    async function loadCustomer() {
      // 1. Check in sessionStorage
      try {
        const stored = sessionStorage.getItem("apnasolar_leads");
        if (stored) {
          const list = JSON.parse(stored);
          const found = list.find((item: any) => 
            item.id?.toLowerCase() === customerId.toLowerCase() ||
            item.dbId?.toLowerCase() === customerId.toLowerCase() ||
            customerId.toLowerCase().includes((item.dbId || "").substring(0, 6).toLowerCase())
          );
          if (found && isMounted) {
            setCustomer({
              id: found.id || customerId,
              name: found.name,
              status: "Active Customer",
              email: found.email,
              phone: found.phone,
              city: found.city,
              roofArea: found.roofArea || "Survey Required",
              estKw: found.estKw || "Capacity on Survey",
              contractDate: found.date || "Recent",
              amcActive: true
            });
            setLoading(false);
          }
        }
      } catch (e) {
        console.warn("Storage parse error:", e);
      }

      // 2. Fetch live data from backend endpoint
      try {
        const res = await api.get<any>(`/business/customers/${customerId}`);
        if (isMounted && res) {
          const loc = res.city ? (res.state ? `${res.city}, ${res.state}` : res.city) : (res.address || "New Delhi, Delhi");
          const phone = res.phone || (res.email ? "Contact via email" : "No phone provided");
          const createdDate = res.created_at ? new Date(res.created_at).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "Recent";

          setCustomer({
            id: customerId,
            name: res.name || "Customer",
            status: "Active Customer",
            email: res.email || "No email on record",
            phone: phone,
            city: loc,
            roofArea: "Survey Required",
            estKw: "Capacity on Survey",
            contractDate: createdDate,
            amcActive: true
          });
        }
      } catch (err) {
        console.warn("Backend customer lookup failed:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadCustomer();
    return () => { isMounted = false; };
  }, [customerId]);

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/business/leads-customers" className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{customer.name}</h1>
                <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-600 dark:bg-blue-500/10 dark:border-blue-500/20 text-xs font-bold uppercase tracking-wider">
                  {customer.status}
                </span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mt-1">Customer ID: {customer.id} • Registered {customer.contractDate}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/business/projects/new">
              <button 
                className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold transition-all shadow-md shadow-blue-500/20"
              >
                <Settings className="w-4 h-4" /> Create Project
              </button>
            </Link>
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
                    <p className="font-semibold text-slate-900 dark:text-white break-all">{customer.email}</p>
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
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Location</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{customer.city}</p>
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
                  <p className="text-lg font-bold text-slate-700 dark:text-slate-300 truncate">{customer.city.split(',')[0]}</p>
                </div>
              </div>
            </motion.div>

          </div>

          {/* Right Column: Service & Warranty */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-sm border border-slate-200 dark:border-slate-800">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Warranty & Protection Plan</h3>
              <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-bold">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-base">Tier-1 Guaranteed Customer Coverage</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">25-Year Linear Yield & Inverter Protection Plan</p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                  Active
                </span>
              </div>
            </motion.div>
          </div>

        </div>

      </div>
    </div>
  );
}
