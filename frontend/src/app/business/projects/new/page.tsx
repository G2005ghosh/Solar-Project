"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, CheckCircle2, Zap, Home, Building2, MapPin, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NewProjectPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [fieldTeam, setFieldTeam] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    type: "Residential",
    size: "",
    address: "",
    notes: "",
    assignedTechId: ""
  });

  React.useEffect(() => {
    const saved = sessionStorage.getItem("apnasolar_field_team");
    if (saved) {
      setFieldTeam(JSON.parse(saved));
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const projectId = `PRJ-${Math.floor(Math.random() * 900) + 100}`;
    let initialTeam = ["UN"];
    let assignedTechIds: string[] = [];

    if (formData.assignedTechId) {
      const tech = fieldTeam.find(t => t.id === formData.assignedTechId);
      if (tech) {
        initialTeam = [tech.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().substring(0, 2)];
        assignedTechIds = [tech.id];

        const updatedTeam = fieldTeam.map(t => {
          if (t.id === tech.id) {
            return {
              ...t,
              location: formData.name,
              assignedProjectId: projectId,
              task: `Initial assignment for ${formData.type} project`,
              status: "In Transit"
            };
          }
          return t;
        });
        sessionStorage.setItem("apnasolar_field_team", JSON.stringify(updatedTeam));
      }
    }

    // Create new project object
    const newProject = {
      id: projectId,
      name: formData.name,
      size: `${formData.size} kW`,
      type: formData.type,
      address: formData.address,
      status: "Site Survey",
      progress: 0,
      daysLeft: 30,
      team: initialTeam,
      assignedTechIds: assignedTechIds
    };

    // Save to sessionStorage so the Projects page can render it
    const saved = sessionStorage.getItem("apnasolar_projects");
    const existingProjects = saved ? JSON.parse(saved) : null;
    
    if (existingProjects) {
      sessionStorage.setItem("apnasolar_projects", JSON.stringify([newProject, ...existingProjects]));
    } else {
      sessionStorage.setItem("apnasolar_projects", JSON.stringify([newProject]));
    }

    // Simulate API call delay
    setTimeout(() => {
      router.push("/business/projects");
    }, 1500);
  };

  const projectTypes = [
    { id: 'Residential', icon: Home, desc: 'Home rooftop', color: 'blue' },
    { id: 'Commercial', icon: Building2, desc: 'Business/Office', color: 'indigo' },
    { id: 'Agricultural', icon: Zap, desc: 'Farm/Rural', color: 'emerald' }
  ];

  return (
    <div className="min-h-[100vh] relative bg-slate-50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24 overflow-hidden flex flex-col">
      
      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-500/10 dark:bg-blue-500/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-indigo-500/10 dark:bg-indigo-500/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative max-w-3xl w-full mx-auto space-y-10 z-10 flex-1">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-5"
        >
          <Link href="/business/projects" className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Create New Project</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">Add a new installation project to your pipeline.</p>
          </div>
        </motion.div>

        {/* Modern Progress Stepper */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="relative max-w-2xl mx-auto pt-4"
        >
          <div className="absolute left-0 top-[24px] w-full h-1.5 bg-slate-200/50 dark:bg-slate-800/50 rounded-full overflow-hidden">
            <motion.div 
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
              initial={{ width: "0%" }}
              animate={{ width: step === 1 ? "25%" : "100%" }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
            />
          </div>
          
          <div className="relative flex justify-between items-start">
            {/* Step 1 */}
            <div className="flex flex-col items-center gap-3">
              <motion.div 
                animate={{ scale: step === 1 ? 1.1 : 1 }}
                className={`w-12 h-12 rounded-full flex items-center justify-center font-bold shadow-[0_0_20px_rgba(37,99,235,0.3)] ring-4 ring-slate-50 dark:ring-[#0B1120] transition-colors duration-300 relative z-10 ${step >= 1 ? 'bg-blue-600 text-white border-transparent' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}
              >
                {step > 1 ? <CheckCircle2 className="w-6 h-6 text-white" /> : "1"}
              </motion.div>
              <span className={`text-sm font-bold tracking-wide ${step >= 1 ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`}>Basic Info</span>
            </div>
            
            {/* Step 2 */}
            <div className="flex flex-col items-center gap-3">
              <motion.div 
                animate={{ scale: step === 2 ? 1.1 : 1 }}
                className={`w-12 h-12 rounded-full flex items-center justify-center font-bold border-2 ring-4 ring-slate-50 dark:ring-[#0B1120] transition-colors duration-300 relative z-10 ${step >= 2 ? "text-white shadow-[0_0_20px_rgba(37,99,235,0.3)] border-transparent bg-blue-600" : "text-slate-400 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"}`}
              >
                2
              </motion.div>
              <span className={`text-sm font-bold tracking-wide ${step >= 2 ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`}>Site Details</span>
            </div>
          </div>
        </motion.div>

        {/* Form Container */}
        <div className="relative max-w-2xl mx-auto mt-12">
          <AnimatePresence mode="wait">
            <motion.div 
              key={step}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.98 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-[40px] p-8 md:p-12 shadow-[0_8px_40px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_40px_rgb(0,0,0,0.2)] border border-slate-200/60 dark:border-slate-700/50"
            >
              <form onSubmit={step === 1 ? (e) => { e.preventDefault(); setStep(2); } : handleSubmit} className="space-y-8">
                
                {step === 1 && (
                  <div className="space-y-8">
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Project Name</label>
                      <input 
                        required 
                        type="text" 
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        placeholder="e.g. Miller Residence Installation" 
                        className="w-full px-6 py-4 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 outline-none text-slate-900 dark:text-white transition-all text-lg font-medium placeholder:text-slate-400 shadow-sm"
                      />
                    </div>

                    <div className="space-y-4">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Project Type</label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {projectTypes.map(type => {
                          const isSelected = formData.type === type.id;
                          return (
                            <motion.div 
                              whileHover={{ scale: 1.02, y: -2 }}
                              whileTap={{ scale: 0.98 }}
                              key={type.id}
                              onClick={() => setFormData({...formData, type: type.id})}
                              className={`cursor-pointer rounded-3xl p-6 border-2 transition-all duration-300 relative overflow-hidden ${
                                isSelected 
                                  ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-900/20 shadow-[0_8px_20px_rgba(37,99,235,0.12)]' 
                                  : 'border-slate-200/60 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-300 hover:shadow-md'
                              }`}
                            >
                              {/* Selection Indicator */}
                              <AnimatePresence>
                                {isSelected && (
                                  <motion.div 
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0, opacity: 0 }}
                                    className="absolute top-4 right-4 text-blue-600"
                                  >
                                    <CheckCircle2 className="w-5 h-5 fill-blue-100 dark:fill-blue-900/50" />
                                  </motion.div>
                                )}
                              </AnimatePresence>

                              <div className={`w-12 h-12 rounded-2xl mb-4 flex items-center justify-center transition-colors ${
                                isSelected ? 'bg-blue-600 text-white shadow-[0_4px_12px_rgba(37,99,235,0.3)]' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                              }`}>
                                <type.icon className="w-6 h-6" />
                              </div>
                              <h4 className={`text-lg font-extrabold ${isSelected ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>{type.id}</h4>
                              <p className={`text-sm mt-1 font-medium ${isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'}`}>{type.desc}</p>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-8">
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Estimated System Size (kW)</label>
                      <input 
                        required 
                        type="text" 
                        value={formData.size}
                        onChange={e => setFormData({...formData, size: e.target.value})}
                        placeholder="e.g. 12.5" 
                        className="w-full px-6 py-4 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 outline-none text-slate-900 dark:text-white transition-all text-lg font-medium placeholder:text-slate-400 shadow-sm"
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Site Address</label>
                      <div className="relative group">
                        <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                        <input 
                          required 
                          type="text" 
                          value={formData.address}
                          onChange={e => setFormData({...formData, address: e.target.value})}
                          placeholder="123 Solar Way, Austin, TX" 
                          className="w-full pl-14 pr-6 py-4 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 outline-none text-slate-900 dark:text-white transition-all text-lg font-medium placeholder:text-slate-400 shadow-sm"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Assign Initial Technician (Optional)</label>
                      <select 
                        value={formData.assignedTechId}
                        onChange={e => setFormData({...formData, assignedTechId: e.target.value})}
                        className="w-full px-6 py-4 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 outline-none text-slate-900 dark:text-white transition-all text-lg font-medium shadow-sm appearance-none cursor-pointer"
                      >
                        <option value="">-- Leave Unassigned --</option>
                        {fieldTeam.map(t => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.role}) - {t.status}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Additional Notes</label>
                      <textarea 
                        rows={3}
                        value={formData.notes}
                        onChange={e => setFormData({...formData, notes: e.target.value})}
                        placeholder="Any site-specific constraints or customer requests..." 
                        className="w-full px-6 py-4 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 outline-none text-slate-900 dark:text-white transition-all resize-none text-lg font-medium placeholder:text-slate-400 shadow-sm"
                      />
                    </div>
                  </div>
                )}
                
                {/* Form Navigation Actions */}
                <div className="pt-6 mt-8 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                  {step === 2 ? (
                    <button type="button" onClick={() => setStep(1)} className="px-6 py-3.5 rounded-xl text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex items-center gap-2">
                      <ArrowLeft className="w-4 h-4" /> Back
                    </button>
                  ) : <div />}
                  
                  <button 
                    type="submit" 
                    disabled={isSubmitting || (step === 1 && !formData.name)}
                    className="flex items-center gap-2.5 px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-[0_4px_20px_rgba(37,99,235,0.4)] hover:shadow-[0_4px_25px_rgba(37,99,235,0.5)] hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:hover:-translate-y-0 disabled:cursor-not-allowed disabled:shadow-none"
                  >
                    {step === 1 ? (
                      <>Continue <ArrowRight className="w-4 h-4" /></>
                    ) : isSubmitting ? (
                      <><Loader2 className="w-5 h-5 animate-spin" /> Creating...</>
                    ) : (
                      <><CheckCircle2 className="w-5 h-5" /> Finish & Create</>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}