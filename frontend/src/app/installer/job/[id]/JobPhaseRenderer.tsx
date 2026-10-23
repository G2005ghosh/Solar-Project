"use client";
import { useRouter } from "next/navigation";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ShieldAlert, FileText, CheckCircle2, Wrench, Lock, AlertCircle, Zap, ClipboardCheck, X, AlertTriangle, Layers, Sun, Cpu, Cable, Send } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";

// The 5 standard phases of a solar installation
const PHASES = [
  {
    key: "Site Survey",
    label: "Site Survey & Safety Prep",
    desc: "Hazard assessment, OSHA compliance, and site measurements.",
    tasks: ["Conduct roof/site assessment", "Complete OSHA safety checklist", "Document site measurements & shading report"],
    icon: ClipboardCheck,
  },
  {
    key: "Permitting",
    label: "Racking & Standoffs",
    desc: "Structural mounts, torque verification, and penetration sealing.",
    tasks: ["Install roof anchors and standoffs", "Mount racking rails", "Torque verification on all penetrations"],
    icon: Wrench,
  },
  {
    key: "Installation",
    label: "Panel & DC Wiring",
    desc: "Mount solar panels, run string wiring, and execute continuity tests.",
    tasks: ["Mount solar panels to racking", "Run DC wire strings to combiner/junction box", "Verify string voltage & ground continuity"],
    icon: Zap,
  },
  {
    key: "Inspection",
    label: "Inverter & Grid Tie-in",
    desc: "Connect inverter, grid interconnect, and system testing.",
    tasks: ["Install and wire inverter", "Complete grid tie-in connection", "Run system commissioning tests"],
    icon: Wrench,
  },
  {
    key: "Commissioning",
    label: "Commissioning & Handover",
    desc: "Final inspection, monitoring setup, and customer walkthrough.",
    tasks: ["Pass AHJ final inspection", "Configure monitoring portal", "Customer walkthrough & sign-off"],
    icon: CheckCircle2,
  },
];

const STATUS_TO_PHASE_INDEX: Record<string, number> = {
  "Site Survey": 0,
  "Permitting": 1,
  "Installation": 2,
  "Inspection": 3,
  "Commissioning": 4,
};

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

interface StoredTechMember {
  id: string;
  name: string;
  role: string;
  assignedProjectId?: string;
  task?: string;
  status?: string;
  location?: string;
}

export function JobPhaseRenderer({ projectId, currentPath }: { projectId: string, currentPath: string }) {
  const [assignedProject, setAssignedProject] = useState<StoredProject | null>(null);
  const [tasks, setTasks] = useState([false, false, false]);
  const [phaseMarked, setPhaseMarked] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showDesignModal, setShowDesignModal] = useState(false);
  const [issueType, setIssueType] = useState("Structural");
  const [issueText, setIssueText] = useState("");
  const [issueSent, setIssueSent] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadProject() {
      // 1. Identify active logged-in technician
      const sessionUserRaw = sessionStorage.getItem("apnasolar_user") || sessionStorage.getItem("apnasolar_registered_user");
      let activeUserName: string | null = null;
      if (sessionUserRaw) {
        try {
          const u = JSON.parse(sessionUserRaw);
          activeUserName = u.name || null;
        } catch {}
      }

      try {
        const liveJobs = await api.get<any[]>('/installer/jobs/assigned');
        if (isMounted && Array.isArray(liveJobs) && liveJobs.length > 0) {
          const project = liveJobs.find(j => j.id === projectId);
          // Check if this project is actually assigned to the active technician
          const isAssignedToMe = activeUserName 
            ? Boolean(project && project.assignedTech && project.assignedTech.toLowerCase().includes(activeUserName.toLowerCase().split(' ')[0]))
            : false;

          if (project && isAssignedToMe) {
            setAssignedProject({
              id: project.id,
              name: project.projectTitle || project.name,
              address: project.address || "Field Location",
              status: project.stage || project.status || "Site Survey",
              progress: project.status === "COMPLETED" ? 100 : 0,
              size: project.system_capacity_kw ? `${parseFloat(project.system_capacity_kw)} kW` : "6.5 kW",
              type: "Rooftop Solar",
              daysLeft: 4,
              team: [project.assignedTech || "Lead Installer"]
            });
            return;
          }
        }
      } catch (err) {
        console.warn('Backend load project error:', err);
      }

      if (isMounted) {
        setAssignedProject(null);
      }
    }

    loadProject();
    return () => { isMounted = false; };
  }, [projectId]);

  const toggleTask = (index: number) => {
    const newTasks = [...tasks];
    newTasks[index] = !newTasks[index];
    setTasks(newTasks);
  };

  const router = useRouter();
  const handleMarkComplete = () => {
    if (!assignedProject) return;

    const phaseKeys = PHASES.map(p => p.key);
    const currentIdx = STATUS_TO_PHASE_INDEX[assignedProject.status] ?? 0;
    const nextStatus = phaseKeys[currentIdx + 1] ?? "Completed";
    const nextProgress = nextStatus === "Completed" ? 100 : Math.round(((currentIdx + 1) / PHASES.length) * 100);

    // Update project in PostgreSQL backend
    fetch(`http://localhost:5000/api/installer/jobs/${assignedProject.id}/phase`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus, phase: nextStatus === "Completed" ? "completed" : "installation", progress: nextProgress })
    }).catch(e => console.warn(e));

    // Update project in sessionStorage
    const savedProjects = sessionStorage.getItem("apnasolar_projects");
    if (savedProjects) {
      try {
        const projects: StoredProject[] = JSON.parse(savedProjects);
        const updated = projects.map((p: StoredProject) => {
          if (p.id === assignedProject.id) {
            return { ...p, status: nextStatus, progress: nextProgress };
          }
          return p;
        });
        sessionStorage.setItem("apnasolar_projects", JSON.stringify(updated));
      } catch {}
      setAssignedProject({ ...assignedProject, status: nextStatus, progress: nextProgress });
      
      // Clear tasks for the new phase
      setTasks([false, false, false]);
      setPhaseMarked(true);
      setTimeout(() => setPhaseMarked(false), 2000);
      const phasePaths = ["survey", "permitting", "installation", "inspection", "commissioning", "completed"];
      router.push(`/installer/job/${assignedProject.id}/${phasePaths[currentIdx + 1] ?? "completed"}`);
    }
  };

  if (!assignedProject) {
    return (
      <div className="space-y-8 max-w-4xl mx-auto pb-24 text-center mt-20">
        <AlertCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h1 className="text-3xl font-extrabold text-slate-900">No Active Deployment</h1>
        <p className="text-slate-500">You do not have any project assigned to you at the moment.</p>
        <Link href="/installer">
          <Button className="mt-6">Return to Dashboard</Button>
        </Link>
      </div>
    );
  }

  const isFullyDone = currentPath === "completed";
  const PATH_TO_INDEX: Record<string, number> = { survey: 0, permitting: 1, installation: 2, inspection: 3, commissioning: 4, completed: 5 };
  const currentPhaseIdx = PATH_TO_INDEX[currentPath] ?? 0;
  const progress = isFullyDone ? 100 : Math.round((currentPhaseIdx / PHASES.length) * 100);
  const activePhase = isFullyDone ? PHASES[4] : PHASES[currentPhaseIdx];

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Active Deployment</h1>
          <p className="text-slate-500 mt-2 text-lg">
            {assignedProject.name}
            {assignedProject.address ? ` • ${assignedProject.address}` : ""}
          </p>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
          <Button
            onClick={() => { setShowReportModal(true); setIssueSent(false); setIssueText(""); }}
            variant="outline"
            className="text-rose-600 border-rose-200 bg-rose-50 hover:bg-rose-100 rounded-xl h-11 font-medium shadow-sm"
          >
            <ShieldAlert className="w-4 h-4 mr-2" /> Report Issue
          </Button>
          <Button
            onClick={() => setShowDesignModal(true)}
            className="bg-slate-900 text-white hover:bg-slate-800 rounded-xl h-11 font-medium shadow-md"
          >
            <FileText className="w-4 h-4 mr-2" /> System Design
          </Button>
        </motion.div>
      </div>

      {/* ... rest of stepper ... */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
        className="bg-white rounded-[32px] border border-slate-200 shadow-xl overflow-hidden"
      >
        {/* Progress Header */}
        <div className="bg-slate-900 text-white p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="text-blue-400 font-semibold tracking-widest text-sm uppercase mb-1">Current Status</div>
              <h2 className="text-2xl font-bold">{activePhase.label}</h2>
              <p className="text-slate-400 text-sm mt-1 max-w-xs">{activePhase.desc}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="font-bold text-3xl">{progress}%</div>
                <div className="text-slate-400 text-sm font-medium">Phase {currentPhaseIdx + 1} of {PHASES.length}</div>
              </div>
              <div className="relative w-16 h-16">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="32" cy="32" r="28" className="stroke-slate-700" strokeWidth="6" fill="none" />
                  <circle cx="32" cy="32" r="28" className="stroke-blue-500 transition-all duration-1000 ease-out" strokeWidth="6" fill="none" strokeDasharray="175" strokeDashoffset={175 - (175 * progress) / 100} strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Project Info Strip */}
        <div className="px-8 py-4 bg-slate-50 border-b border-slate-100 flex flex-wrap gap-4 text-sm text-slate-500 font-medium">
          <span>📦 {assignedProject.size}</span>
          <span>🏷️ {assignedProject.type}</span>
          {assignedProject.daysLeft != null && <span>⏳ {assignedProject.daysLeft} days remaining</span>}
          <span>🆔 {assignedProject.id}</span>
        </div>

        {/* Stepper */}
        <div className="p-4 sm:p-8">
          <div className="relative border-l-2 border-slate-100 ml-6 space-y-8 pb-4">
            {PHASES.map((phase, idx) => {
              const done = idx < currentPhaseIdx;
              const active = idx === currentPhaseIdx;
              const Icon = phase.icon;

              if (done) return (
                <div key={phase.key} className="relative pl-8 group">
                  <div className="absolute left-[-17px] bg-emerald-500 text-white w-8 h-8 rounded-full flex items-center justify-center ring-4 ring-white shadow-sm">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-400 text-lg line-through decoration-slate-300">{phase.label}</h4>
                  <p className="text-sm text-slate-400 mt-0.5">{phase.desc}</p>
                </div>
              );

              if (active) return (
                <div key={phase.key} className="relative pl-8">
                  <div className="absolute left-[-21px] bg-blue-600 text-white w-10 h-10 rounded-full flex items-center justify-center ring-8 ring-blue-50 shadow-lg z-10">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="bg-blue-50/50 rounded-2xl border border-blue-100 p-6 -mt-4 shadow-sm">
                    <h4 className="font-extrabold text-blue-900 text-xl mb-1">{phase.label}</h4>
                    <p className="text-sm text-blue-700/80 mb-6 font-medium">{phase.desc}</p>
                    <div className="space-y-3 bg-white p-2 rounded-xl shadow-sm border border-slate-100">
                      {phase.tasks.map((task, tIdx) => (
                        <label key={tIdx} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors group">
                          <div onClick={() => !isFullyDone && toggleTask(tIdx)} className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${tasks[tIdx] ? "bg-blue-600 border-blue-600 text-white" : "border-slate-300 group-hover:border-blue-400"}`}>
                            {tasks[tIdx] && <CheckCircle2 className="w-4 h-4" />}
                          </div>
                          <span className={`text-sm font-semibold transition-colors ${tasks[tIdx] ? "text-slate-400 line-through" : "text-slate-700"}`}>{task}</span>
                        </label>
                      ))}
                    </div>
                    <div className="mt-8 flex justify-end">
                      <Button onClick={handleMarkComplete} disabled={!tasks.every(t => t) || isFullyDone} className={`rounded-xl px-8 py-6 text-base font-bold shadow-md transition-all ${tasks.every(t => t) && !isFullyDone ? "bg-blue-600 hover:bg-blue-700 text-white hover:scale-105" : "bg-slate-200 text-slate-400 cursor-not-allowed"}`}>
                        {phaseMarked ? "✓ Phase Marked!" : isFullyDone ? "All Phases Complete" : "Mark Phase Complete"}
                      </Button>
                    </div>
                  </div>
                </div>
              );

              return (
                <div key={phase.key} className="relative pl-8 pt-4">
                  <div className="absolute left-[-15px] bg-slate-100 text-slate-400 w-7 h-7 rounded-full flex items-center justify-center ring-4 ring-white border border-slate-200">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <h4 className="font-bold text-slate-400 text-lg">{phase.label}</h4>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* ── Report Issue Modal ── */}
      <AnimatePresence>
        {showReportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowReportModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-lg bg-white rounded-[32px] shadow-2xl border border-slate-200 overflow-hidden">
              <div className="flex items-center justify-between p-6 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-rose-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Report Site Issue</h3>
                    <p className="text-xs text-slate-500">{assignedProject.name} · {assignedProject.id}</p>
                  </div>
                </div>
                <button onClick={() => setShowReportModal(false)} className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {issueSent ? (
                <div className="p-10 text-center">
                  <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto mb-3" />
                  <h4 className="text-xl font-bold text-slate-900">Issue Reported!</h4>
                  <p className="text-slate-500 mt-1 text-sm">Your supervisor has been notified and will follow up shortly.</p>
                  <Button onClick={() => setShowReportModal(false)} className="mt-6 rounded-xl">Close</Button>
                </div>
              ) : (
                <div className="p-6 space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Issue Type</label>
                    <div className="grid grid-cols-3 gap-2">
                      {["Structural", "Electrical", "Safety", "Equipment", "Weather", "Other"].map(type => (
                        <button key={type} onClick={() => setIssueType(type)} className={`px-3 py-2 rounded-xl text-sm font-semibold border-2 transition-all ${issueType === type ? "border-rose-500 bg-rose-50 text-rose-700" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}>
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Description</label>
                    <textarea
                      rows={4}
                      value={issueText}
                      onChange={e => setIssueText(e.target.value)}
                      placeholder="Describe the issue in detail — what happened, location on site, safety risk level..."
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-slate-800 text-sm resize-none placeholder:text-slate-400 transition-all"
                    />
                  </div>
                  <div className="flex gap-3 pt-1">
                    <Button type="button" onClick={() => setShowReportModal(false)} variant="outline" className="flex-1 rounded-xl h-12">Cancel</Button>
                    <Button
                      disabled={!issueText.trim()}
                      onClick={() => { if (issueText.trim()) setIssueSent(true); }}
                      className="flex-1 h-12 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-4 h-4 mr-2" /> Submit Report
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── System Design Modal ── */}
      <AnimatePresence>
        {showDesignModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowDesignModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-lg bg-white rounded-[32px] shadow-2xl border border-slate-200 overflow-hidden">
              <div className="flex items-center justify-between p-6 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center">
                    <Layers className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">System Design</h3>
                    <p className="text-xs text-slate-500">{assignedProject.name} · {assignedProject.id}</p>
                  </div>
                </div>
                <button onClick={() => setShowDesignModal(false)} className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: Sun, label: "System Size", value: assignedProject.size, color: "bg-amber-50 text-amber-600" },
                    { icon: Layers, label: "Project Type", value: assignedProject.type, color: "bg-blue-50 text-blue-600" },
                    { icon: Cpu, label: "Panel Count", value: assignedProject.size ? `${Math.round(parseFloat(assignedProject.size) / 0.4)} panels` : "—", color: "bg-indigo-50 text-indigo-600" },
                    { icon: Cable, label: "Inverter Type", value: assignedProject.type === "Residential" ? "Microinverter" : "String Inverter", color: "bg-emerald-50 text-emerald-600" },
                  ].map(({ icon: Icon, label, value, color }) => (
                    <div key={label} className="bg-slate-50 rounded-2xl p-4 flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-medium">{label}</p>
                        <p className="text-sm font-bold text-slate-900">{value}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="bg-slate-50 rounded-2xl p-4">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Site Address</p>
                  <p className="text-sm font-semibold text-slate-800">{assignedProject.address || "—"}</p>
                </div>
                <div className="bg-slate-50 rounded-2xl p-4">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Notes / Special Instructions</p>
                  <p className="text-sm text-slate-600">{assignedProject.notes || "No special instructions. Follow standard installation protocol."}</p>
                </div>
                <Button onClick={() => setShowDesignModal(false)} className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold mt-2">
                  Close
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
