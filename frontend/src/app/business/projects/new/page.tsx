"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Zap, Home, Building2, MapPin, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NewProjectPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    type: "Residential",
    size: "",
    address: "",
    notes: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      router.push("/business/projects");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/business/projects" className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Create New Project</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm font-medium">Add a new installation project to your pipeline.</p>
          </div>
        </div>

        {/* Progress Stepper */}
        <div className="flex items-center justify-between mb-8 relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-full z-0"></div>
          <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-600 rounded-full z-0 transition-all duration-500" style={{ width: step === 1 ? '50%' : '100%' }}></div>
          
          <div className="relative z-10 flex flex-col items-center gap-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${step >= 1 ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}>
              1
            </div>
            <span className={`text-xs font-bold ${step >= 1 ? 'text-blue-600' : 'text-slate-400'}`}>Basic Info</span>
          </div>
          
          <div className="relative z-10 flex flex-col items-center gap-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${step >= 2 ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-400'}`}>
              2
            </div>
            <span className={`text-xs font-bold ${step >= 2 ? 'text-blue-600' : 'text-slate-400'}`}>Site Details</span>
          </div>
        </div>

        {/* Form Container */}
        <motion.div 
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white dark:bg-slate-900 rounded-[32px] p-6 md:p-10 shadow-xl border border-slate-200 dark:border-slate-800"
        >
          <form onSubmit={step === 1 ? (e) => { e.preventDefault(); setStep(2); } : handleSubmit} className="space-y-6">
            
            {step === 1 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Project Name</label>
                  <input 
                    required 
                    type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. Miller Residence Installation" 
                    className="w-full px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 outline-none dark:text-white transition-all text-lg"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Project Type</label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { id: 'Residential', icon: Home, desc: 'Home rooftop' },
                      { id: 'Commercial', icon: Building2, desc: 'Business/Office' },
                      { id: 'Agricultural', icon: Zap, desc: 'Farm/Rural' }
                    ].map(type => (
                      <div 
                        key={type.id}
                        onClick={() => setFormData({...formData, type: type.id})}
                        className={`cursor-pointer rounded-2xl p-4 border-2 transition-all ${
                          formData.type === type.id 
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 shadow-md' 
                            : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-200'
                        }`}
                      >
                        <type.icon className={`w-6 h-6 mb-3 ${formData.type === type.id ? 'text-blue-600' : 'text-slate-400'}`} />
                        <h4 className={`font-bold ${formData.type === type.id ? 'text-blue-900 dark:text-blue-100' : 'text-slate-700 dark:text-slate-300'}`}>{type.id}</h4>
                        <p className={`text-xs mt-1 ${formData.type === type.id ? 'text-blue-600/80 dark:text-blue-300' : 'text-slate-500'}`}>{type.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Estimated System Size (kW)</label>
                  <input 
                    required 
                    type="text" 
                    value={formData.size}
                    onChange={e => setFormData({...formData, size: e.target.value})}
                    placeholder="e.g. 12.5" 
                    className="w-full px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 outline-none dark:text-white transition-all text-lg"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Site Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input 
                      required 
                      type="text" 
                      value={formData.address}
                      onChange={e => setFormData({...formData, address: e.target.value})}
                      placeholder="123 Solar Way, Austin, TX" 
                      className="w-full pl-14 pr-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 outline-none dark:text-white transition-all text-lg"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Additional Notes</label>
                  <textarea 
                    rows={3}
                    value={formData.notes}
                    onChange={e => setFormData({...formData, notes: e.target.value})}
                    placeholder="Any site-specific constraints or customer requests..." 
                    className="w-full px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 outline-none dark:text-white transition-all resize-none"
                  />
                </div>
              </div>
            )}
            
            <div className="pt-8 mt-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              {step === 2 ? (
                <button type="button" onClick={() => setStep(1)} className="px-6 py-3 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  Back
                </button>
              ) : <div></div>}
              
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold shadow-xl shadow-blue-500/25 transition-all disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {step === 1 ? 'Continue' : isSubmitting ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Creating...</>
                ) : (
                  <><CheckCircle2 className="w-5 h-5" /> Create Project</>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}