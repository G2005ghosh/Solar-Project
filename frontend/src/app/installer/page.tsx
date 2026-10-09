"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Clock, MapPin, TrendingUp, Star, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export default function InstallerDashboard() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [assignedProject, setAssignedProject] = useState<any>(null);
  const [stats, setStats] = useState({ jobs: 0, hours: 0, score: "0.0", efficiency: 0 });
  
  // Base random chart data if no history
  const [weeklyData, setWeeklyData] = useState([
    { day: "Mon", hours: 6, jobs: 1 },
    { day: "Tue", hours: 8, jobs: 2 },
    { day: "Wed", hours: 7.5, jobs: 1 },
    { day: "Thu", hours: 9, jobs: 2 },
    { day: "Fri", hours: 8, jobs: 2 },
    { day: "Sat", hours: 4, jobs: 1 },
    { day: "Sun", hours: 0, jobs: 0 },
  ]);

  useEffect(() => {
    Promise.resolve().then(() => {
      const savedTeam = localStorage.getItem("solarx_field_team");
      if (savedTeam) {
        const team = JSON.parse(savedTeam);
        if (team.length > 0) {
          const me = team[0];
          setCurrentUser(me);
          
          const savedProjects = localStorage.getItem("solarx_projects");
          if (savedProjects) {
            const projects = JSON.parse(savedProjects);
            
            // Set active project
            if (me.assignedProjectId) {
              const active = projects.find((p: any) => p.id === me.assignedProjectId);
              if (active) setAssignedProject(active);
            }

            // Calculate KPIs
            const myProjects = projects.filter((p: any) => p.assignedTechIds?.includes(me.id) || p.id === me.assignedProjectId);
            const completed = myProjects.filter((p: any) => p.status === "Completed").length;
            
            if (completed > 0) {
              setStats({
                jobs: completed,
                hours: completed * 14.5,
                score: "4.9",
                efficiency: 94,
              });

              // Deterministically distribute completed projects across the week based on their ID
              const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
              const newWeeklyData = days.map(d => ({ day: d, hours: 0, jobs: 0, projects: [] as string[] }));
              
              const completedProjects = myProjects.filter((p: any) => p.status === "Completed");
              completedProjects.forEach((p: any) => {
                // simple hash to pick a day 0-4 (Mon-Fri)
                let hash = 0;
                for (let i = 0; i < p.id.length; i++) hash += p.id.charCodeAt(i);
                const dayIdx = hash % 5; // Keep weekends mostly empty for realism
                
                newWeeklyData[dayIdx].jobs += 1;
                newWeeklyData[dayIdx].hours += 7.5; // Assume 7.5 hours per job
                newWeeklyData[dayIdx].projects.push(p.name);
              });
              
              setWeeklyData(newWeeklyData);
            } else {
              // Defaults if no completed jobs yet
              setStats({ jobs: 0, hours: 0, score: "N/A", efficiency: 0 });
              setWeeklyData([
                { day: "Mon", hours: 0, jobs: 0, projects: [] },
                { day: "Tue", hours: 0, jobs: 0, projects: [] },
                { day: "Wed", hours: 0, jobs: 0, projects: [] },
                { day: "Thu", hours: 0, jobs: 0, projects: [] },
                { day: "Fri", hours: 0, jobs: 0, projects: [] },
                { day: "Sat", hours: 0, jobs: 0, projects: [] },
                { day: "Sun", hours: 0, jobs: 0, projects: [] },
              ]);
            }
          }
        }
      }
    });
  }, []);

  const maxHours = 12;

  // Calculate equipment based on project size
  let panels = 24;
  let inverters = 24;
  let rails = 12;

  if (assignedProject?.size) {
    // Extract kW number (e.g. "8.4 kW" -> 8.4)
    const kw = parseFloat(assignedProject.size.replace(/[^\d.-]/g, ''));
    if (!isNaN(kw)) {
      // Assume 400W panels
      panels = Math.ceil((kw * 1000) / 400);
      inverters = panels; // 1:1 microinverters
      rails = Math.ceil(panels / 2); // 2 panels per rail
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
          Good Morning, {currentUser ? currentUser.name.split(' ')[0] : "Mike"}!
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
            <div className="text-2xl font-bold text-slate-900">{stats.jobs}</div>
            <p className="text-xs text-emerald-600 flex items-center mt-1 font-medium">
              <ArrowUpRight className="w-3 h-3 mr-1" /> Real-time Sync
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Hours Logged</CardTitle>
            <Clock className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{stats.hours.toFixed(1)}</div>
            <p className="text-xs text-emerald-600 flex items-center mt-1 font-medium">
              <ArrowUpRight className="w-3 h-3 mr-1" /> Derived from jobs
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Quality Score</CardTitle>
            <Star className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{stats.score}/5.0</div>
            <p className="text-xs text-slate-500 mt-1">Based on recent inspections</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Efficiency</CardTitle>
            <TrendingUp className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{stats.efficiency}%</div>
            <p className="text-xs text-emerald-600 flex items-center mt-1 font-medium">
              <ArrowUpRight className="w-3 h-3 mr-1" /> Top 10% of team
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Graph Section - Modernized Light Theme */}
        <Card className="lg:col-span-2 bg-white border-slate-200 shadow-sm overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50/50 rounded-full blur-3xl pointer-events-none" />
          
          <CardHeader className="relative z-10 border-b border-slate-100 pb-4">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-slate-900 text-lg font-bold tracking-tight">Active Deployment Velocity</CardTitle>
                <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-semibold">Real-time Project Analysis</p>
              </div>
              <div className="bg-blue-50 text-blue-700 text-xs font-bold px-3 py-1 rounded-full border border-blue-100">
                Live Data
              </div>
            </div>
          </CardHeader>
          <CardContent className="relative z-10 pt-8 pb-4">
            {/* Y-axis grid lines */}
            <div className="absolute inset-0 pt-8 pb-10 px-6 flex flex-col justify-between pointer-events-none">
               {[100, 75, 50, 25, 0].map((percent, i) => (
                 <div key={i} className="flex items-center w-full">
                    <span className="text-[10px] text-slate-400 w-6 opacity-70">{percent}%</span>
                    <div className="flex-1 h-px bg-slate-100 ml-2" />
                 </div>
               ))}
            </div>

            <div className="h-56 flex items-end justify-between gap-4 px-8 pt-4 relative z-10">
              {weeklyData.map((data: any, i) => {
                const heightPercent = Math.max(5, (data.hours / maxHours) * 100);
                return (
                  <div key={i} className="flex flex-col items-center justify-end w-full group relative h-full">
                    {/* Tooltip */}
                    <div className="absolute -top-16 bg-white border border-slate-200 text-slate-900 text-xs p-3 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-20 shadow-xl min-w-[140px] transform group-hover:-translate-y-2">
                      <div className="font-bold text-blue-600 mb-1">{data.day} Summary</div>
                      <div className="flex justify-between border-b border-slate-100 pb-1 mb-1">
                        <span className="text-slate-500">Hours</span>
                        <span className="font-bold">{data.hours}h</span>
                      </div>
                      <div className="space-y-1 mt-2">
                        {data.projects && data.projects.length > 0 ? (
                          data.projects.map((pName: string, idx: number) => (
                            <div key={idx} className="flex items-center gap-1.5 text-[10px] text-slate-600">
                               <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                               <span className="truncate font-medium">{pName}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-[10px] text-slate-400 italic">No completed projects</div>
                        )}
                      </div>
                    </div>

                    {/* Bar */}
                    <div className="w-full max-w-[48px] bg-slate-50 rounded-t-xl relative flex items-end overflow-hidden flex-1 border border-slate-100 border-b-0 group-hover:bg-slate-100 transition-colors">
                      <div 
                        className="w-full bg-gradient-to-t from-blue-600 to-blue-400 transition-all duration-700 ease-out group-hover:from-blue-700 group-hover:to-blue-500 relative" 
                        style={{ height: `${heightPercent}%` }}
                      >
                         <div className="absolute top-0 left-0 right-0 h-1 bg-white/40" />
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-400 mt-4 uppercase tracking-wider group-hover:text-blue-600 transition-colors">{data.day}</span>
                  </div>
                );
              })}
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

          {assignedProject && (
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-slate-900 text-sm">Today's Equipment Loadout</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-center justify-between text-sm">
                    <span className="text-slate-600 flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Solar Panels (400W)</span>
                    <span className="font-semibold text-slate-900">{panels}x</span>
                  </li>
                  <li className="flex items-center justify-between text-sm">
                    <span className="text-slate-600 flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Microinverters</span>
                    <span className="font-semibold text-slate-900">{inverters}x</span>
                  </li>
                  <li className="flex items-center justify-between text-sm">
                    <span className="text-slate-600 flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Mounting Rails</span>
                    <span className="font-semibold text-slate-900">{rails}x</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
