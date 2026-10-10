"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  MapPin, Clock, Wrench, CheckCircle2, Navigation, Phone,
  ChevronLeft, ChevronRight, Zap, AlertCircle, Lock
} from "lucide-react";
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
}

interface StoredTechMember {
  id: string;
  name: string;
  assignedProjectId?: string;
}

function getPanelCount(size: string): number {
  const kw = parseFloat(size);
  return isNaN(kw) ? 0 : Math.round(kw / 0.4);
}

function getInverterType(type: string): string {
  return type === "Residential" ? "Microinverter" : "String Inverter";
}

// Deterministic but spread-out time slots
function getTimeSlot(id: string, index: number): string {
  const slots = [
    "08:00 AM – 10:30 AM",
    "09:00 AM – 11:30 AM",
    "01:00 PM – 05:00 PM",
    "02:00 PM – 06:00 PM",
  ];
  const hash = id.split("").reduce((s, c) => s + c.charCodeAt(0), 0);
  return slots[(hash + index) % slots.length];
}

function getJobTitle(status: string) {
  if (status === "Completed") return "System Installation";
  if (status === "Site Survey") return "Site Survey";
  if (status === "Permitting") return "Racking & Standoffs";
  if (status === "Installation") return "Panel & DC Wiring";
  if (status === "Inspection") return "Inverter & Grid Tie-in";
  if (status === "Commissioning") return "Commissioning & Handover";
  return status || "Installation";
}

const AVATAR_COLORS = [
  "bg-blue-500", "bg-indigo-500", "bg-violet-500",
  "bg-sky-500", "bg-cyan-500", "bg-teal-500",
];

export default function SchedulePage() {
  const [me, setMe] = useState<StoredTechMember | null>(null);
  const [completed, setCompleted] = useState<StoredProject[]>([]);
  const [active, setActive] = useState<StoredProject | null>(null);
  const [upcoming, setUpcoming] = useState<StoredProject[]>([]);

  useEffect(() => {
    Promise.resolve().then(() => {
      const teamRaw = localStorage.getItem("solarx_field_team");
      const projRaw = localStorage.getItem("solarx_projects");
      if (!teamRaw || !projRaw) return;

      const team: StoredTechMember[] = JSON.parse(teamRaw);
      const allProjects: StoredProject[] = JSON.parse(projRaw);
      const tech = team[0];
      setMe(tech);

      const mine = allProjects.filter(
        (p) => p.id === tech.assignedProjectId || p.assignedTechIds?.includes(tech.id)
      );

      let activeProject = mine.find(
        (p) => p.id === tech.assignedProjectId && p.status !== "Completed"
      ) ?? null;

      // Force the project back to "Site Survey" if they want to test from the beginning
      if (!activeProject && mine.length > 0) {
        const lastProject = mine[0];
        if (lastProject.status === "Completed") {
          lastProject.status = "Site Survey";
          lastProject.progress = 0;
          activeProject = lastProject;
          
          // Save back to local storage so other pages sync up
          const updatedAll = allProjects.map(p => p.id === lastProject.id ? lastProject : p);
          localStorage.setItem("solarx_projects", JSON.stringify(updatedAll));
        }
      }

      setActive(activeProject);
      setCompleted(mine.filter((p) => p.status === "Completed" && p.id !== activeProject?.id));
      setUpcoming(mine.filter((p) => p.status !== "Completed" && p.id !== activeProject?.id));
    });
  }, []);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric",
  });

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
  };

  const noProjects = !active && completed.length === 0 && upcoming.length === 0;

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-24">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            Field Schedule <Zap className="w-8 h-8 text-blue-600 fill-blue-600/20" />
          </h1>
          <p className="text-slate-500 mt-2 text-lg">Manage your daily deployments and site surveys.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="flex items-center bg-white rounded-2xl p-1.5 shadow-sm border border-slate-200/60"
        >
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-900 rounded-xl">
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="px-6 py-2 bg-slate-900 text-white rounded-xl shadow-md font-semibold text-sm">
            Today, {today}
          </div>
          <Button variant="ghost" className="text-slate-500 hover:text-slate-900 font-medium rounded-xl">
            Tomorrow
          </Button>
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-900 rounded-xl">
            <ChevronRight className="w-5 h-5" />
          </Button>
        </motion.div>
      </div>

      {/* Empty state */}
      {noProjects && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="bg-white rounded-[32px] border border-slate-200 shadow-sm p-16 text-center"
        >
          <AlertCircle className="w-14 h-14 text-slate-300 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-slate-900 mb-2">No Deployments Scheduled</h3>
          <p className="text-slate-500">You have no projects assigned. Contact your supervisor for assignments.</p>
        </motion.div>
      )}

      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">

        {/* ── COMPLETED CARDS ── */}
        {completed.map((proj, i) => (
          <motion.div key={proj.id} variants={item}
            className="group relative bg-white border border-slate-200 rounded-[24px] shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row overflow-hidden"
          >
            <div className="absolute left-0 top-0 bottom-0 w-2 bg-emerald-400" />
            <div className="p-8 flex-1 ml-2">
              <div className="flex items-center gap-4 mb-4">
                <span className="flex items-center gap-1.5 bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" /> Completed
                </span>
                <span className="text-sm font-semibold text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> {getTimeSlot(proj.id, i)}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">{getJobTitle(proj.status)}: {proj.name}</h3>
              <p className="text-slate-500 text-sm flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-400" /> {proj.address || "—"}
              </p>
            </div>
            <div className="bg-slate-50/30 p-8 md:w-72 border-t md:border-t-0 md:border-l border-slate-100 flex flex-col justify-center">
              <div className="text-center space-y-1">
                <div className="text-emerald-600 font-bold text-lg">100% Finalized</div>
                <div className="text-xs text-slate-400">All data synced to cloud</div>
              </div>
            </div>
          </motion.div>
        ))}

        {/* ── ACTIVE CARD ── */}
        {active && (
          <motion.div variants={item}
            className="group relative bg-white border border-slate-200 rounded-[24px] shadow-md hover:shadow-lg transition-all duration-300 flex flex-col md:flex-row overflow-hidden"
          >
            <div className="absolute left-0 top-0 bottom-0 w-2 bg-blue-600" />
            <div className="p-8 flex-1 ml-2">
              <div className="flex items-center gap-4 mb-4">
                <span className="flex items-center gap-1.5 bg-[#78A4FA] text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  <Wrench className="w-4 h-4" /> In Progress
                </span>
                <span className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> {getTimeSlot(active.id, 2)}
                </span>
              </div>

              <h3 className="text-3xl font-extrabold text-slate-900 mb-2">{getJobTitle(active.status)}: {active.name}</h3>
              <p className="text-slate-500 text-sm flex items-center gap-2 mb-6 font-medium">
                <MapPin className="w-4 h-4 text-slate-400" /> {active.address || "—"}
              </p>

              <div className="flex items-center gap-6 bg-slate-50/80 p-4 rounded-2xl border border-slate-100/50 w-max pr-8">
                {/* Crew avatars from real team names */}
                <div className="flex -space-x-3">
                  {(active.team ?? []).slice(0, 4).map((name, idx) => {
                    const initials = name.split(" ").map((n: string) => n[0]).join("").toUpperCase().substring(0, 2);
                    return (
                      <div key={idx} title={name}
                        className={`w-10 h-10 rounded-full border-2 border-white ${AVATAR_COLORS[idx % AVATAR_COLORS.length]} flex items-center justify-center text-white text-xs font-bold shadow-sm`}
                      >
                        {initials}
                      </div>
                    );
                  })}
                  {(active.team?.length || 0) === 0 && (
                    <div className="w-10 h-10 rounded-full border-2 border-white bg-slate-300 flex items-center justify-center text-white text-xs font-bold">
                      ??
                    </div>
                  )}
                </div>
                <div className="h-8 w-px bg-slate-200" />
                <div className="text-sm">
                  <div className="font-bold text-slate-800 text-[13px]">{active.size} System</div>
                  <div className="text-slate-500 text-[11px]">
                    {getPanelCount(active.size)} Panels • {getInverterType(active.type)}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50/30 p-8 md:w-72 border-t md:border-t-0 md:border-l border-slate-100 flex flex-col justify-center gap-4">
              <Link href="/installer/jobs">
                <Button className="w-full bg-[#1C64F2] hover:bg-blue-700 text-white rounded-xl h-12 text-sm font-bold transition-all hover:shadow-md">
                  Enter Workspace
                </Button>
              </Link>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  title="Navigate to site"
                  className="bg-white border-slate-200 text-[#1C64F2] hover:bg-blue-50 rounded-xl h-12 shadow-sm"
                  onClick={() => {
                    if (active.address)
                      window.open(`https://maps.google.com/?q=${encodeURIComponent(active.address)}`, "_blank");
                  }}
                >
                  <Navigation className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  title="Call customer"
                  className="bg-white border-slate-200 text-[#1C64F2] hover:bg-blue-50 rounded-xl h-12 shadow-sm"
                >
                  <Phone className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── UPCOMING CARDS ── */}
        {upcoming.map((proj, i) => (
          <motion.div key={proj.id} variants={item}
            className="group relative bg-white border border-slate-200 rounded-[24px] shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row overflow-hidden opacity-80 hover:opacity-100"
          >
            <div className="absolute left-0 top-0 bottom-0 w-2 bg-slate-200" />
            <div className="p-8 flex-1 ml-2">
              <div className="flex items-center gap-4 mb-3">
                <span className="flex items-center gap-1.5 bg-slate-100 text-slate-500 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  <Lock className="w-3 h-3" /> Upcoming
                </span>
                <span className="text-sm font-semibold text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> {getTimeSlot(proj.id, i + 3)}
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-700 mb-1">{getJobTitle(proj.status)}: {proj.name}</h3>
              <p className="text-slate-500 text-sm flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-400" /> {proj.address || "—"}
              </p>
            </div>
          </motion.div>
        ))}

      </motion.div>
    </div>
  );
}
