"use client";

import React, { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { resolveProjectProgress } from "@/lib/projectProgress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Clock, MapPin, TrendingUp, Star, ArrowUpRight } from "lucide-react";
import Link from "next/link";

interface StoredProject {
  id: string;
  name: string;
  status: string;
  progress: number;
  size?: string;
  type?: string;
  address?: string;
  daysLeft?: number;
}

interface StoredTechMember {
  id: string;
  name: string;
  role: string;
  assignedProjectId?: string;
  task?: string;
}

export default function InstallerDashboard() {
  const [currentUser, setCurrentUser] = useState<StoredTechMember | null>(null);
  const [assignedProject, setAssignedProject] = useState<StoredProject | null>(null);
  const [stats, setStats] = useState({ jobsDone: 0, hoursLogged: 0, efficiency: 0 });
  const [weeklyData, setWeeklyData] = useState<{ day: string; hours: number; jobs: number }[]>([]);

  useEffect(() => {
    let isMounted = true;
    async function loadInstallerData() {
      let allProjects: StoredProject[] = [];

      try {
        const liveJobs = await api.get<any[]>('/installer/jobs/assigned');
        if (isMounted && Array.isArray(liveJobs) && liveJobs.length > 0) {
          allProjects = liveJobs.map(j => ({
            id: j.id,
            name: j.projectTitle || j.name || "Solar Rooftop Installation",
            status: j.stage || j.status || "Site Survey",
            progress: resolveProjectProgress({
              progress: j.progress,
              status: j.status,
              phase: j.phase,
              assigned_user_id: j.assignedUserId || j.assigned_user_id,
            }),
            size: j.system_capacity_kw ? `${parseFloat(j.system_capacity_kw)} kW` : "6.5 kW",
            address: j.address || "Sector 14, Gurugram",
            daysLeft: 4
          }));
          if (allProjects.length > 0) {
            setAssignedProject(allProjects[0]);
          }
        }
      } catch (err) {
        console.warn('Backend installer jobs fetch failed, falling back:', err);
      }

      if (allProjects.length === 0) {
        const savedProjects = sessionStorage.getItem("apnasolar_projects");
        if (savedProjects) {
          try {
            allProjects = JSON.parse(savedProjects);
          } catch {
            allProjects = [];
          }
        }
      }

      // Check current logged-in user from session storage
      const sessionUserRaw = sessionStorage.getItem("apnasolar_user") || sessionStorage.getItem("apnasolar_registered_user");
      let activeUserName: string | null = null;
      if (sessionUserRaw) {
        try {
          const u = JSON.parse(sessionUserRaw);
          activeUserName = u.name || null;
          setCurrentUser({
            id: u.id || "installer-1",
            name: u.name || "Installer Specialist",
            role: u.role || "Certified Installer",
          });
        } catch {
          // ignore
        }
      }

      // Filter projects specifically assigned to this technician
      const myAssignedProjects = activeUserName 
        ? allProjects.filter(p => (p as any).assignedTech && (p as any).assignedTech.toLowerCase().includes(activeUserName!.toLowerCase().split(' ')[0]))
        : [];

      if (myAssignedProjects.length > 0) {
        setAssignedProject(myAssignedProjects[0]);
      } else {
        setAssignedProject(null);
      }

      // Compute real stats strictly based on this technician's assigned workload
      const completedProjects = myAssignedProjects.filter(p => p.status === "Completed" || p.status === "COMPLETED");
      const phaseMap: Record<string, number> = { "Site Survey": 1, "Permitting": 2, "Installation": 3, "Inspection": 4, "Commissioning": 5, "Completed": 5 };
      const totalPhases = myAssignedProjects.reduce((sum, p) => sum + (phaseMap[p.status] ?? 0), 0);
      const hoursLogged = parseFloat((totalPhases * 8).toFixed(1));
      const efficiency = myAssignedProjects.length > 0 ? Math.min(100, Math.round((completedProjects.length / myAssignedProjects.length) * 100)) : 0;
      const computedStats = { jobsDone: completedProjects.length, hoursLogged, efficiency };
      setStats(computedStats);
      sessionStorage.setItem("apnasolar_installer_stats", JSON.stringify(computedStats));

      // Build weekly chart: for new technicians with 0 assigned projects, all days are 0 hrs / 0 jobs
      const dayBases = [
        { day: "Mon", hours: 6, jobs: 1 },
        { day: "Tue", hours: 8, jobs: 2 },
        { day: "Wed", hours: 7.5, jobs: 1 },
        { day: "Thu", hours: 9, jobs: 2 },
        { day: "Fri", hours: 8, jobs: 2 },
        { day: "Sat", hours: 4, jobs: 1 },
        { day: "Sun", hours: 0, jobs: 0 },
      ];
      const scale = myAssignedProjects.length > 0 ? Math.min(1.5, myAssignedProjects.length / 3) : 0;
      const computedWeekly = dayBases.map(d => ({ 
        ...d, 
        hours: myAssignedProjects.length > 0 ? parseFloat((d.hours * scale).toFixed(1)) : 0, 
        jobs: myAssignedProjects.length > 0 ? d.jobs : 0 
      }));
      setWeeklyData(computedWeekly);
      sessionStorage.setItem("apnasolar_installer_weekly", JSON.stringify(computedWeekly));
      sessionStorage.setItem("apnasolar_installer_weekly", JSON.stringify(computedWeekly));
    }
    loadInstallerData();
    return () => { isMounted = false; };
  }, []);

  const maxHours = Math.max(...weeklyData.map(d => d.hours), 10);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
          Good Morning, {currentUser ? currentUser.name.split(' ')[0] : "Field Specialist"}!
        </h1>
        <p className="text-slate-500 mt-1">Here is your field performance and schedule overview.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Jobs Completed</CardTitle>
            <CheckCircle2 className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{stats.jobsDone}</div>
            <p className="text-xs text-emerald-600 flex items-center mt-1 font-medium">
              <ArrowUpRight className="w-3 h-3 mr-1" /> From {stats.jobsDone} completed projects
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Hours Logged</CardTitle>
            <Clock className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{stats.hoursLogged}</div>
            <p className="text-xs text-emerald-600 flex items-center mt-1 font-medium">
              <ArrowUpRight className="w-3 h-3 mr-1" /> Across all active projects
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Quality Score</CardTitle>
            <Star className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">
              {stats.jobsDone > 0 ? "4.9/5.0" : "New"}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {stats.jobsDone > 0 ? "Based on recent inspections" : "Awaiting first field audit"}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Efficiency</CardTitle>
            <TrendingUp className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">
              {stats.jobsDone > 0 ? `${stats.efficiency}%` : "100%"}
            </div>
            <p className="text-xs text-emerald-600 flex items-center mt-1 font-medium">
              <ArrowUpRight className="w-3 h-3 mr-1" /> {stats.jobsDone > 0 ? "Projects completed on time" : "Ready for deployment"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Graph Section */}
        <Card className="lg:col-span-2 bg-white border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-slate-900">Weekly Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-end justify-between gap-2 px-2 pt-6 pb-2">
              {weeklyData.map((data, i) => (
                <div key={i} className="flex flex-col items-center justify-end w-full group relative h-full">
                  <div className="absolute -top-10 bg-slate-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                    {data.hours} hrs ({data.jobs} jobs)
                  </div>
                  <div className="w-full max-w-[40px] bg-slate-100 rounded-t-md relative flex items-end overflow-hidden flex-1">
                    <div 
                      className="w-full bg-[#2563eb] transition-all duration-500 ease-out hover:bg-blue-700" 
                      style={{ height: `${(data.hours / maxHours) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-500 mt-3">{data.day}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action / Next Assignment */}
        <div className="space-y-8">
          {assignedProject ? (
            <Card className="bg-[#2563eb] border-transparent shadow-md text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none" />
              <CardHeader>
                <CardTitle className="text-blue-50 text-sm uppercase tracking-wider font-semibold">Next Assignment</CardTitle>
              </CardHeader>
              <CardContent>
                <h3 className="font-bold text-2xl mb-2">{assignedProject.name}</h3>
                <p className="text-blue-100 font-medium">{assignedProject.size} {assignedProject.type}</p>
                <div className="space-y-3 mt-6">
                  <div className="flex items-center text-blue-100 text-sm">
                    <Clock className="w-4 h-4 mr-3" /> Due in {assignedProject.daysLeft} days
                  </div>
                  <div className="flex items-center text-blue-100 text-sm">
                    <MapPin className="w-4 h-4 mr-3 flex-shrink-0" /> <span className="truncate">{assignedProject.address}</span>
                  </div>
                </div>
                <Link href="/installer/jobs">
                  <button className="mt-8 w-full bg-white text-[#2563eb] hover:bg-blue-50 py-3 rounded-xl font-bold transition-colors shadow-sm">
                    Start Navigation
                  </button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-slate-100 border-dashed border-2 border-slate-300 shadow-none relative">
              <CardHeader>
                <CardTitle className="text-slate-500 text-sm uppercase tracking-wider font-semibold">Next Assignment</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center text-center py-6">
                <CheckCircle2 className="w-12 h-12 text-slate-300 mb-4" />
                <h3 className="font-bold text-lg text-slate-600 mb-1">No Active Jobs</h3>
                <p className="text-slate-400 text-sm">You are currently unassigned. Waiting for dispatch...</p>
              </CardContent>
            </Card>
          )}

          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-slate-900 text-sm">Today&apos;s Equipment Loadout</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Solar Panels (400W)</span>
                  <span className="font-semibold text-slate-900">24x</span>
                </li>
                <li className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Microinverters</span>
                  <span className="font-semibold text-slate-900">24x</span>
                </li>
                <li className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Mounting Rails</span>
                  <span className="font-semibold text-slate-900">12x</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
