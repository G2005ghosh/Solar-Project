"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowRight, ArrowLeft, CheckCircle2, User, 
  Zap, Sun, Battery, DollarSign, 
  FileText, Building2, Send, Download, Sparkles, Search
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CreateProposalPage() {
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    customerName: "",
    email: "",
    phone: "",
    streetAddress: "",
    streetAddress2: "",
    city: "",
    state: "",
    pincode: "",
    bpNumber: "",
    address: "",
    systemSize: 8,
    connectionType: "Single Phase",
    sanctionLoad: "5",
    rooftopArea: "500",
    panelType: "Monocrystalline PERC (400W)",
    inverterType: "String Inverter with Optimizers",
    batteryAdded: false,
    pricePerWatt: 2.75,
    subsidyEligible: true,
  });

  const updateForm = (field: string, value: string | number | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const calculateFinancials = () => {
    const grossCost = formData.systemSize * 1000 * formData.pricePerWatt;
    const batteryCost = formData.batteryAdded ? 8500 : 0;
    const totalGross = grossCost + batteryCost;
    const subsidy = formData.subsidyEligible ? totalGross * 0.30 : 0; // Simulated 30% tax credit
    const netCost = totalGross - subsidy;
    
    return { grossCost, batteryCost, totalGross, subsidy, netCost };
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    // Simulate generation delay
    setTimeout(() => {
      setIsGenerating(false);
      setIsComplete(true);
    }, 2500);
  };

  const steps = [
    { num: 1, title: "Customer Details", icon: User },
    { num: 2, title: "System Design", icon: Sun },
    { num: 3, title: "Financials", icon: DollarSign },
    { num: 4, title: "Review & Generate", icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-8">
        <Link href="/business/quotations" className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Quotations
        </Link>
        <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tight">
          Create New Proposal
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Generate a highly accurate, customized quotation for your client.</p>
      </div>

      {/* Main Container */}
      <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-[32px] shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        
        {/* Progress Stepper */}
        <div className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 px-8 py-6">
          <div className="flex justify-between items-center relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full z-0"></div>
            <div 
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#1C64F2] rounded-full z-0 transition-all duration-500 ease-in-out" 
              style={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
            ></div>
            
            {steps.map((s) => (
              <div key={s.num} className="relative z-10 flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                  step >= s.num 
                    ? "bg-[#1C64F2] text-white shadow-lg shadow-blue-500/30 border-2 border-white dark:border-slate-900" 
                    : "bg-white dark:bg-slate-800 text-slate-400 border-2 border-slate-200 dark:border-slate-700"
                }`}>
                  {step > s.num ? <CheckCircle2 className="w-5 h-5" /> : <s.icon className="w-4 h-4" />}
                </div>
                <span className={`text-[11px] font-bold uppercase tracking-wider hidden md:block ${
                  step >= s.num ? "text-slate-900 dark:text-white" : "text-slate-400"
                }`}>
                  {s.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Form Area */}
        <div className="p-8 md:p-10 min-h-[400px]">
          <AnimatePresence mode="wait">
            
            {/* STEP 1 */}
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Customer Information</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Enter the prospect&apos;s details or select from CRM leads.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Search Existing Lead (Optional)</label>
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input type="text" placeholder="Start typing a name..." className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-900 dark:text-white text-sm" />
                    </div>
                  </div>

                  {/* First Name & Last Name */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      First Name <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      value={formData.firstName} 
                      onChange={(e) => {
                        const val = e.target.value;
                        updateForm('firstName', val);
                        updateForm('customerName', `${val} ${formData.lastName}`.trim());
                      }} 
                      placeholder="John" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-900 dark:text-white text-sm" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Last Name <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      value={formData.lastName} 
                      onChange={(e) => {
                        const val = e.target.value;
                        updateForm('lastName', val);
                        updateForm('customerName', `${formData.firstName} ${val}`.trim());
                      }} 
                      placeholder="Doe" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-900 dark:text-white text-sm" 
                    />
                  </div>

                  {/* Street Address */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Street Address
                    </label>
                    <input 
                      type="text" 
                      value={formData.streetAddress} 
                      onChange={(e) => {
                        updateForm('streetAddress', e.target.value);
                        updateForm('address', e.target.value);
                      }} 
                      placeholder="123 Main Street" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-900 dark:text-white text-sm" 
                    />
                  </div>

                  {/* Street Address Line 2 (Optional) */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Street Address Line 2 (Optional)
                    </label>
                    <input 
                      type="text" 
                      value={formData.streetAddress2} 
                      onChange={(e) => updateForm('streetAddress2', e.target.value)} 
                      placeholder="Apartment, Suite, Floor" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-900 dark:text-white text-sm" 
                    />
                  </div>

                  {/* City & State / Province */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      City
                    </label>
                    <input 
                      type="text" 
                      value={formData.city} 
                      onChange={(e) => updateForm('city', e.target.value)} 
                      placeholder="e.g., Mumbai, Delhi, Bangalore" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-900 dark:text-white text-sm" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      State / Province
                    </label>
                    <input 
                      type="text" 
                      value={formData.state} 
                      onChange={(e) => updateForm('state', e.target.value)} 
                      placeholder="e.g., Maharashtra, Gujarat, etc." 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-900 dark:text-white text-sm" 
                    />
                  </div>

                  {/* Postal / Zip Code & Phone Number */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Postal / Zip Code
                    </label>
                    <input 
                      type="text" 
                      value={formData.pincode} 
                      onChange={(e) => updateForm('pincode', e.target.value)} 
                      placeholder="110001" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-900 dark:text-white text-sm" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      type="tel" 
                      value={formData.phone} 
                      onChange={(e) => updateForm('phone', e.target.value)} 
                      placeholder="+91 98765 43210" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-900 dark:text-white text-sm" 
                    />
                    <p className="text-[11px] text-slate-400">Enter a valid phone number</p>
                  </div>

                  {/* Email Address & BP Number */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      type="email" 
                      value={formData.email} 
                      onChange={(e) => updateForm('email', e.target.value)} 
                      placeholder="john@example.com" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-900 dark:text-white text-sm" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      BP Number <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      value={formData.bpNumber} 
                      onChange={(e) => updateForm('bpNumber', e.target.value)} 
                      placeholder="BP-12345" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-900 dark:text-white text-sm" 
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">System Design Specs</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Configure the hardware and system capacity.</p>
                </div>

                <div className="space-y-6">
                  <div className="space-y-4 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2"><Zap className="w-4 h-4 text-amber-500" /> System Capacity (kWp)</label>
                      <span className="text-xl font-bold text-[#1C64F2]">{formData.systemSize} kW</span>
                    </div>
                    <input 
                      type="range" 
                      min="2" max="50" step="0.5" 
                      value={formData.systemSize} 
                      onChange={(e) => updateForm('systemSize', parseFloat(e.target.value))}
                      className="w-full accent-[#1C64F2]" 
                    />
                    <div className="flex justify-between text-xs text-slate-400 font-semibold uppercase">
                      <span>2 kW</span>
                      <span>50 kW</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Panel Technology</label>
                      <select 
                        value={formData.panelType}
                        onChange={(e) => updateForm('panelType', e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-700 dark:text-slate-300"
                      >
                        <option>Monocrystalline PERC (400W)</option>
                        <option>Bifacial High-Efficiency (450W)</option>
                        <option>Standard Polycrystalline (330W)</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Inverter Type</label>
                      <select 
                        value={formData.inverterType}
                        onChange={(e) => updateForm('inverterType', e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-700 dark:text-slate-300"
                      >
                        <option>String Inverter with Optimizers</option>
                        <option>Microinverter System</option>
                        <option>Hybrid String Inverter</option>
                      </select>
                    </div>
                  </div>

                  {/* Installation Details Section */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">2</span>
                        <h3 className="font-bold text-slate-900 dark:text-white text-base">Installation Details</h3>
                      </div>
                      <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        ⚠️ Required for DISCOM
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Connection Type Dropdown */}
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
                          Connection Type <span className="text-rose-500">*</span>
                        </label>
                        <select
                          value={formData.connectionType}
                          onChange={(e) => updateForm('connectionType', e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-700 dark:text-slate-300 text-sm font-medium"
                        >
                          <option value="Single Phase">Single Phase</option>
                          <option value="Three Phase">Three Phase</option>
                          <option value="Hybrid">Hybrid</option>
                        </select>
                      </div>

                      {/* Sanction Load */}
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                          Sanction Load (in KW)
                        </label>
                        <input
                          type="number"
                          value={formData.sanctionLoad}
                          onChange={(e) => updateForm('sanctionLoad', e.target.value)}
                          placeholder="e.g., 5"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-700 dark:text-slate-300 text-sm"
                        />
                      </div>

                      {/* Solar Plant Capacity (Derived from System Size) */}
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                          Solar Plant Capacity (kWp)
                        </label>
                        <input
                          type="text"
                          readOnly
                          value={`${formData.systemSize} kWp (${formData.connectionType})`}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 text-sm font-semibold cursor-not-allowed"
                        />
                      </div>

                      {/* Rooftop Area */}
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                          Rooftop Area (in Sq. Ft.)
                        </label>
                        <input
                          type="number"
                          value={formData.rooftopArea}
                          onChange={(e) => updateForm('rooftopArea', e.target.value)}
                          placeholder="e.g., 500"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#1C64F2]/50 outline-none text-slate-700 dark:text-slate-300 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div 
                    onClick={() => updateForm('batteryAdded', !formData.batteryAdded)}
                    className={`cursor-pointer border-2 rounded-2xl p-4 flex items-center justify-between transition-all ${
                      formData.batteryAdded ? 'border-[#1C64F2] bg-blue-50 dark:bg-blue-900/10' : 'border-slate-200 dark:border-slate-700 hover:border-[#1C64F2]/50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${formData.batteryAdded ? 'bg-[#1C64F2] text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                        <Battery className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white">Add Battery Backup</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">10 kWh Storage System (+$8,500)</p>
                      </div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${formData.batteryAdded ? 'border-[#1C64F2] bg-[#1C64F2] text-white' : 'border-slate-300 dark:border-slate-600'}`}>
                      {formData.batteryAdded && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Pricing & Incentives</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Fine-tune the financial aspects of the proposal.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50 md:col-span-2">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-bold text-slate-900 dark:text-white">Base Price Per Watt ($/W)</label>
                      <span className="text-xl font-bold text-slate-900 dark:text-white">${formData.pricePerWatt.toFixed(2)}</span>
                    </div>
                    <input 
                      type="range" 
                      min="2.00" max="4.00" step="0.05" 
                      value={formData.pricePerWatt} 
                      onChange={(e) => updateForm('pricePerWatt', parseFloat(e.target.value))}
                      className="w-full accent-[#1C64F2]" 
                    />
                    <div className="flex justify-between text-xs text-slate-400 font-semibold uppercase">
                      <span>$2.00/W (Aggressive)</span>
                      <span>$4.00/W (Premium)</span>
                    </div>
                  </div>

                  <div 
                    onClick={() => updateForm('subsidyEligible', !formData.subsidyEligible)}
                    className={`cursor-pointer border-2 rounded-2xl p-4 flex items-center justify-between transition-all md:col-span-2 ${
                      formData.subsidyEligible ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/10' : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${formData.subsidyEligible ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white">Apply Government ITC (30%)</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Assumes customer has tax appetite to claim credit.</p>
                      </div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${formData.subsidyEligible ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600'}`}>
                      {formData.subsidyEligible && <CheckCircle2 className="w-3 h-3" />}
                    </div>
                  </div>
                </div>

                {/* Live Math Preview */}
                <div className="bg-slate-900 rounded-2xl p-6 text-white mt-6 shadow-xl relative overflow-hidden">
                  {/* Decorative background glow */}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full blur-[100px] opacity-20 -translate-y-1/2 translate-x-1/3"></div>
                  
                  <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 relative z-10">Financial Preview</h4>
                  <div className="space-y-3 relative z-10 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-300">System Base Cost ({formData.systemSize} kW)</span>
                      <span className="font-semibold text-white">${calculateFinancials().grossCost.toLocaleString()}</span>
                    </div>
                    {formData.batteryAdded && (
                      <div className="flex justify-between">
                        <span className="text-slate-300">Battery Storage (10 kWh)</span>
                        <span className="font-semibold text-white">${calculateFinancials().batteryCost.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="w-full h-px bg-slate-700 my-2"></div>
                    <div className="flex justify-between">
                      <span className="text-slate-300">Total Gross System Cost</span>
                      <span className="font-semibold text-white">${calculateFinancials().totalGross.toLocaleString()}</span>
                    </div>
                    {formData.subsidyEligible && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Federal Tax Credit (30%)</span>
                        <span className="font-bold">- ${calculateFinancials().subsidy.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="w-full h-px bg-slate-700 my-2"></div>
                    <div className="flex justify-between items-center pt-1">
                      <span className="text-base font-bold text-white">Net System Cost</span>
                      <span className="text-2xl font-black text-white">${calculateFinancials().netCost.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 4 */}
            {step === 4 && (
              <motion.div 
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col items-center justify-center text-center py-10"
              >
                {!isGenerating && !isComplete ? (
                  <>
                    <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] rounded-full flex items-center justify-center mb-6 shadow-inner">
                      <FileText className="w-10 h-10" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Ready to Generate Proposal</h2>
                    <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
                      You are about to generate an official proposal document for <strong>{formData.customerName || 'the customer'}</strong> for a <strong>{formData.systemSize} kW</strong> system at <strong>${calculateFinancials().netCost.toLocaleString()}</strong> net cost.
                    </p>
                    <Button 
                      onClick={handleGenerate}
                      className="bg-[#1C64F2] hover:bg-blue-700 text-white rounded-full px-10 py-6 text-lg font-bold shadow-lg shadow-blue-500/30 transition-transform hover:scale-105 group flex items-center gap-3"
                    >
                      <Sparkles className="w-5 h-5" /> Generate Official PDF
                    </Button>
                  </>
                ) : isGenerating ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-16 h-16 border-4 border-slate-200 border-t-[#1C64F2] rounded-full animate-spin mb-6"></div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white">Compiling Proposal...</h3>
                    <p className="text-slate-500 mt-2">Generating system charts and financials...</p>
                  </div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center text-center"
                  >
                    <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-inner">
                      <CheckCircle2 className="w-12 h-12" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Proposal Generated!</h2>
                    <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
                      Document ID <strong>#QT-2026-085</strong> has been created and saved to the CRM.
                    </p>
                    
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <Button className="bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 dark:text-slate-900 text-white rounded-xl px-8 py-2.5 font-bold flex items-center gap-2">
                        <Download className="w-4 h-4" /> Download PDF
                      </Button>
                      <Button className="bg-[#1C64F2] hover:bg-blue-700 text-white rounded-xl px-8 py-2.5 font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20">
                        <Send className="w-4 h-4" /> Send to Customer
                      </Button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Footer Navigation */}
        {!isGenerating && !isComplete && (
          <div className="bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 p-6 flex justify-between items-center rounded-b-[32px]">
            <Button 
              variant="ghost" 
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              className={`font-semibold rounded-xl gap-2 ${step === 1 ? 'opacity-0' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <ArrowLeft className="w-4 h-4" /> Previous Step
            </Button>
            
            {step < 4 ? (
              <Button 
                onClick={() => setStep(step + 1)}
                className="bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl px-8 font-bold gap-2 transition-all shadow-md"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </Button>
            ) : null}
          </div>
        )}

      </div>
    </div>
  );
}
