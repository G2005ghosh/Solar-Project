"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  ArrowLeft, User, Phone, MapPin, CheckCircle2, 
  HardHat, Award, Zap
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AddTechPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    role: "Master Solar Electrician",
    location: "HQ Reserve",
    task: "Awaiting next deployment dispatch"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Fetch existing team
    const existingData = sessionStorage.getItem("apnasolar_field_team");
    let currentTeam = [];
    if (existingData) {
      currentTeam = JSON.parse(existingData);
    } else {
      // Default initial mock if none exists
      currentTeam = [
        { id: "TM-01", name: "Rajesh Kumar", role: "Certified Surveyor Lead", phone: "+91 98221 00991", status: "On Site Survey", location: "Sector 8 (John Doe Site)", task: "Rooftop boundary and tilt verification", color: "text-blue-500 bg-blue-500/10 border-blue-500/20" },
        { id: "TM-02", name: "Aakash Verma", role: "Master Solar Electrician", phone: "+91 98771 44552", status: "In Transit", location: "Apex Agro Mill (Phase 2)", task: "Inverter bi-directional sync testing", color: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
        { id: "TM-03", name: "Sunil Rawat", role: "Structure Specialist", phone: "+91 99112 88334", status: "Available", location: "Central Warehouse (Noida)", task: "Awaiting next deployment dispatch", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" },
        { id: "TM-04", name: "Priya Sharma", role: "Grid Integration Engineer", phone: "+91 98443 11223", status: "Inspecting", location: "TechCorp HQ (Austin)", task: "Final DISCOM meter checking", color: "text-purple-500 bg-purple-500/10 border-purple-500/20" },
      ];
    }
    
    // Generate new tech ID
    const newId = `TM-0${currentTeam.length + 1}`;
    
    // Determine color randomly or based on role
    const colors = [
      "text-blue-500 bg-blue-500/10 border-blue-500/20",
      "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
      "text-purple-500 bg-purple-500/10 border-purple-500/20",
      "text-amber-500 bg-amber-500/10 border-amber-500/20",
      "text-rose-500 bg-rose-500/10 border-rose-500/20"
    ];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newTech = {
      id: newId,
      name: formData.name,
      phone: formData.phone,
      role: formData.role,
      status: "Available",
      location: formData.location,
      task: formData.task,
      color: randomColor
    };

    // Save to sessionStorage
    const updatedTeam = [newTech, ...currentTeam];
    sessionStorage.setItem("apnasolar_field_team", JSON.stringify(updatedTeam));

    // Simulate network delay
    setTimeout(() => {
      setIsSubmitting(false);
      router.push("/business/field-team");
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-8">
        <Link href="/business/field-team" className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Field Operations
        </Link>
        <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tight">
          Add Technician
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm md:text-base">
          Onboard a new field engineer or surveyor to the deployment team.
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
            
            {/* Tech Info */}
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
                <User className="w-5 h-5 text-[#1C64F2]" /> Technician Profile
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Rahul Gupta"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Contact Number</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="tel" 
                      required
                      placeholder="+91 99999 00000"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white" 
                    />
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-slate-100 dark:border-slate-800" />

            {/* Role & Base */}
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
                <HardHat className="w-5 h-5 text-[#1C64F2]" /> Role & Assignment
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Specialization Role</label>
                  <div className="relative">
                    <Award className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select 
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white appearance-none"
                    >
                      <option>Certified Surveyor Lead</option>
                      <option>Master Solar Electrician</option>
                      <option>Structure Specialist</option>
                      <option>Grid Integration Engineer</option>
                      <option>Field Technician</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Base Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. HQ Reserve or Noida Hub"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white" 
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
              <Link href="/business/field-team">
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
                    Add Technician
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