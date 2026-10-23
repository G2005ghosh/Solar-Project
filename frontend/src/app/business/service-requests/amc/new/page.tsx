"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  ArrowLeft, User, MapPin, Phone, ShieldCheck, 
  DollarSign, CheckCircle2, Calendar
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CreateAMCPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    customer: "",
    phone: "",
    address: "",
    plan: "Gold Tier (Bi-Annual)",
    cycle: "Yearly",
    value: "",
    terms: "Includes 2 panel cleanings and 1 full inverter diagnostic per year."
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Fetch existing contracts
    const existingData = sessionStorage.getItem("apnasolar_amc_contracts");
    let currentContracts = [];
    if (existingData) {
      currentContracts = JSON.parse(existingData);
    }
    
    // Generate new contract ID
    const newId = `AMC-${Math.floor(1000 + Math.random() * 9000)}`;
    const newContract = {
      id: newId,
      customer: formData.customer,
      address: formData.address,
      phone: formData.phone,
      plan: formData.plan,
      status: "Active",
      cycle: formData.cycle,
      nextService: "Pending Scheduling",
      value: formData.value.includes("$") ? formData.value : `$${formData.value}`,
      terms: formData.terms
    };

    // Save to sessionStorage
    const updatedContracts = [newContract, ...currentContracts];
    sessionStorage.setItem("apnasolar_amc_contracts", JSON.stringify(updatedContracts));

    // Simulate network delay
    setTimeout(() => {
      setIsSubmitting(false);
      router.push("/business/service-requests/amc");
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-8">
        <Link href="/business/service-requests/amc" className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to AMC Dashboard
        </Link>
        <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tight">
          Create New Contract
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm md:text-base">
          Enroll a customer in a new Annual Maintenance Contract (AMC).
        </p>
      </div>

      {/* Main Form */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-[32px] shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <div className="p-8 md:p-10">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Customer Details */}
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
                <User className="w-5 h-5 text-[#1C64F2]" /> Client Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Customer / Company Name</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Wayne Enterprises"
                    value={formData.customer}
                    onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="tel" 
                      required
                      placeholder="(555) 000-0000"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white" 
                    />
                  </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Service Location Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. 1007 Mountain Drive, Gotham"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white" 
                    />
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-slate-100 dark:border-slate-800" />

            {/* Contract Terms */}
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
                <ShieldCheck className="w-5 h-5 text-[#1C64F2]" /> Contract Agreement
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Service Plan Tier</label>
                  <select 
                    value={formData.plan}
                    onChange={(e) => setFormData({ ...formData, plan: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white appearance-none"
                  >
                    <option>Gold Tier (Bi-Annual)</option>
                    <option>Enterprise O&M</option>
                    <option>Basic Inspection</option>
                    <option>Platinum Warranty</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Billing Cycle</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select 
                      value={formData.cycle}
                      onChange={(e) => setFormData({ ...formData, cycle: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white appearance-none"
                    >
                      <option value="Yearly">Annually</option>
                      <option value="Monthly">Monthly</option>
                      <option value="Quarterly">Quarterly</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Contract Value</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. 499/yr"
                      value={formData.value}
                      onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white" 
                    />
                  </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Included Coverage Terms</label>
                  <textarea 
                    rows={3}
                    placeholder="Describe what is included in this AMC contract..."
                    value={formData.terms}
                    onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white resize-none" 
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
              <Link href="/business/service-requests/amc">
                <button 
                  type="button"
                  className="px-6 py-3 rounded-full text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
              </Link>
              <button 
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-3 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center min-w-[160px] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Create Contract
                  </div>
                )}
              </button>
            </div>
            
          </form>
        </div>
      </motion.div>
    </div>
  );
}