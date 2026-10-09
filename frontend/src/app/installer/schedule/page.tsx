"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Wrench, CheckCircle2, Navigation, Phone, ChevronLeft, ChevronRight, Zap, Loader2 } from "lucide-react";
import Link from "next/link";

interface StoredProject {
  id: string;
  name: string;
  size: string;
  type: string;
  address: string;
  status: string;
  progress: number;
  daysLeft: number;
  team: string[];
  assignedTechIds?: string[];
  notes?: string;
}

export default function SchedulePage() {
  const [projects, setProjects] = useState<StoredProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.resolve().then(() => {
      const savedTeam = localStorage.getItem("solarx_field_team");
      const savedProjects = localStorage.getItem("solarx_projects");

      if (savedTeam && savedProjects) {
        const team = JSON.parse(savedTeam);
        const me = team[0]; // Active installer
        const allProjects: StoredProject[] = JSON.parse(savedProjects);

        // Find all projects assigned to this technician
        const myProjects = allProjects.filter(p => 
          p.assignedTechIds?.includes(me?.id) || p.id === me?.assignedProjectId
        );

        setProjects(myProjects);
        if (me?.assignedProjectId) {
          setActiveProjectId(me.assignedProjectId);
        }
      }
      setIsLoading(false);
    });
  }, []);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
  };

  const todayStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  // Sort projects: Active first, then Upcoming, then Completed
  const sortedProjects = [...projects].sort((a, b) => {
    if (a.id === activeProjectId) return -1;
    if (b.id === activeProjectId) return 1;
    if (a.status !== "Completed" && b.status === "Completed") return -1;
    if (a.status === "Completed" && b.status !== "Completed") return 1;
    return 0;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-24">
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            Field Schedule <Zap className="w-8 h-8 text-blue-600 fill-blue-600/20" />
          </h1>
          <p className="text-slate-500 mt-2 text-lg">Manage your daily deployments and site surveys.</p>
        </motion.div>
        
        {/* Modern Date Carousel */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="flex items-center bg-white rounded-2xl p-1.5 shadow-sm border border-slate-200/60"
        >
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-900 rounded-xl"><ChevronLeft className="w-5 h-5" /></Button>
          <div className="px-6 py-2 bg-slate-900 text-white rounded-xl shadow-md font-semibold text-sm">
            Today, {todayStr}
          </div>
          <Button variant="ghost" className="text-slate-500 hover:text-slate-900 font-medium rounded-xl">Tomorrow</Button>
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-900 rounded-xl"><ChevronRight className="w-5 h-5" /></Button>
        </motion.div>
      </div>

      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        
        {sortedProjects.length === 0 ? (
          <motion.div variants={item} className="text-center py-20 bg-white/50 border border-dashed border-slate-300 rounded-[32px]">
            <p className="text-slate-500 font-medium">No projects scheduled for today.</p>
          </motion.div>
        ) : (
          sortedProjects.map((project) => {
            const isCompleted = project.status === "Completed";
            const isActive = project.id === activeProjectId;
            const isUpcoming = !isActive && !isCompleted;

            if (isCompleted) {
              return (
                <motion.div key={project.id} variants={item} className="group relative bg-white/60 backdrop-blur-xl border border-slate-200 rounded-[24px] shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-2 bg-emerald-400" />
                  <div className="flex flex-col md:flex-row">
                    <div className="p-8 flex-1">
                      <div className="flex items-center gap-4 mb-4">
                        <span className="flex items-center gap-1.5 bg-emerald-100/80 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                          <CheckCircle2 className="w-4 h-4" /> Completed
                        </span>
                      </div>
                      <h3 className="text-2xl font-bold text-slate-800 mb-2">{project.status}: {project.name}</h3>
                      <p className="text-slate-500 flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" /> {project.address || "No address provided"}</p>
                    </div>
                    <div className="bg-slate-50/50 p-8 md:w-72 border-t md:border-t-0 md:border-l border-slate-100 flex flex-col justify-center">
                      <div className="text-center space-y-1">
                        <div className="text-emerald-600 font-bold text-lg">100% Finalized</div>
                        <div className="text-xs text-slate-400">All data synced to cloud</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            }

            if (isActive) {
              return (
                <motion.div key={project.id} variants={item} className="group relative bg-white border border-blue-200 rounded-[24px] shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden ring-4 ring-blue-50/50">
                  <div className="absolute left-0 top-0 bottom-0 w-2 bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.5)]" />
                  <div className="flex flex-col md:flex-row">
                    <div className="p-8 flex-1">
                      <div className="flex items-center gap-4 mb-4">
                        <span className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-md animate-pulse">
                          <Wrench className="w-4 h-4" /> In Progress
                        </span>
                        <span className="text-sm font-bold text-blue-600 flex items-center gap-1.5"><Clock className="w-4 h-4" /> Today</span>
                      </div>
                      <h3 className="text-3xl font-extrabold text-slate-900 mb-2">{project.status}: {project.name}</h3>
                      <p className="text-slate-600 flex items-center gap-2 mb-6 font-medium"><MapPin className="w-5 h-5 text-slate-400" /> {project.address || "No address provided"}</p>
                      
                      <div className="flex flex-wrap items-center gap-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        {project.team && project.team.length > 0 && (
                          <>
                            <div className="flex -space-x-3">
                              {project.team.map((initials, i) => (
                                <div key={i} className="w-10 h-10 rounded-full border-2 border-white shadow-sm bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">
                                  {initials}
                                </div>
                              ))}
                            </div>
                            <div className="h-8 w-px bg-slate-200" />
                          </>
                        )}
                        <div className="text-sm">
                          <div className="font-bold text-slate-900">{project.size} System</div>
                          <div className="text-slate-500 text-xs">{project.type}</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-blue-50/50 p-8 md:w-72 border-t md:border-t-0 md:border-l border-blue-100 flex flex-col justify-center gap-4">
                      <Link href="/installer/jobs" className="w-full">
                        <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20 rounded-xl h-14 text-base font-bold transition-all hover:scale-105 active:scale-95">
                          Enter Workspace
                        </Button>
                      </Link>
                      <div className="grid grid-cols-2 gap-3">
                        <Button variant="outline" className="bg-white border-blue-200 text-blue-700 hover:bg-blue-50 rounded-xl h-12 shadow-sm" title="Navigate">
                          <Navigation className="w-5 h-5" />
                        </Button>
                        <Button variant="outline" className="bg-white border-blue-200 text-blue-700 hover:bg-blue-50 rounded-xl h-12 shadow-sm" title="Call Customer">
                          <Phone className="w-5 h-5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            }

            if (isUpcoming) {
              return (
                <motion.div key={project.id} variants={item} className="group relative bg-white/40 backdrop-blur-sm border border-slate-200/60 rounded-[24px] overflow-hidden opacity-70 hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute left-0 top-0 bottom-0 w-2 bg-slate-300" />
                  <div className="p-8">
                    <div className="flex items-center gap-4 mb-3">
                      <span className="flex items-center gap-1.5 bg-slate-100 text-slate-500 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-slate-200">
                        Upcoming
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-700 mb-1">{project.status}: {project.name}</h3>
                    <p className="text-sm text-slate-500 flex items-center gap-2"><MapPin className="w-4 h-4" /> {project.address || "No address provided"}</p>
                  </div>
                </motion.div>
              );
            }
            return null;
          })
        )}
      </motion.div>
    </div>
  );
}
