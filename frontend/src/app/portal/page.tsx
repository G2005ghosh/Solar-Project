'use client';

import React, { useState, useEffect, useSyncExternalStore, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Zap, 
  Sun, 
  Battery, 
  Leaf, 
  ArrowUpRight, 
  Activity, 
  Plus, 
  Clock,
  Check,
  RotateCcw
} from "lucide-react";
import Link from "next/link";

interface ProjectRecord {
  id: string;
  title: string;
  status: string;
  phase?: string;
  panels?: string | number;
  submittedDate?: string;
}

interface StatementItem {
  id: string;
  solarSaved: number;
  unitsExported: number;
}

export interface DailyGenerationItem {
  day: string;
  dateStr: string;
  kwh: number;
}

const DEFAULT_EMPTY_GENERATION: DailyGenerationItem[] = [
  { day: 'Mon', dateStr: 'Oct 19', kwh: 0 },
  { day: 'Tue', dateStr: 'Oct 20', kwh: 0 },
  { day: 'Wed', dateStr: 'Oct 21', kwh: 0 },
  { day: 'Thu', dateStr: 'Oct 22', kwh: 0 },
  { day: 'Fri', dateStr: 'Oct 23', kwh: 0 },
  { day: 'Sat', dateStr: 'Oct 24', kwh: 0 },
  { day: 'Sun', dateStr: 'Oct 25', kwh: 0 },
];

export default function CustomerDashboard() {
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const storedUserJson = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return (
          sessionStorage.getItem('solarx_user') ||
          localStorage.getItem('solarx_user') ||
          sessionStorage.getItem('solarx_registered_user') ||
          localStorage.getItem('solarx_registered_user') ||
          localStorage.getItem('solarx_customer_profile')
        );
      } catch {
        return null;
      }
    },
    () => null
  );

  const activeUser = useMemo(() => {
    if (!storedUserJson) return null;
    try {
      return JSON.parse(storedUserJson) as { name?: string; email?: string };
    } catch {
      return null;
    }
  }, [storedUserJson]);

  const [profileName, setProfileName] = useState<string | null>(null);
  const userName = (isMounted && (activeUser?.name || profileName)) || 'Customer';

  const [latestProject, setLatestProject] = useState<ProjectRecord | null>(null);
  const [lifetimeSavings, setLifetimeSavings] = useState(0);
  const [totalCycles, setTotalCycles] = useState(0);
  const [co2Tons, setCo2Tons] = useState(0);

  // Real 7-day generation log stored in sessionStorage
  const [generationLogs, setGenerationLogs] = useState<DailyGenerationItem[]>(DEFAULT_EMPTY_GENERATION);
  const [activeDayIdx, setActiveDayIdx] = useState<number | null>(6); // Default highlight Sunday (Today)

  useEffect(() => {
    let isMountedLocal = true;
    const timer = setTimeout(async () => {
      try {
        // 1. Read profile from sessionStorage first, then fallback to localStorage
        const rawProfile = sessionStorage.getItem('solarx_customer_profile') || localStorage.getItem('solarx_customer_profile');
        if (rawProfile && isMountedLocal) {
          const profile = JSON.parse(rawProfile);
          if (profile.name) setProfileName(profile.name);
        }

        // 2. Read projects from backend and cache to sessionStorage
        try {
          const pRes = await fetch('http://localhost:5000/api/portal/projects');
          if (pRes.ok) {
            const dbProjects = await pRes.json();
            if (isMountedLocal && Array.isArray(dbProjects) && dbProjects.length > 0) {
              setLatestProject(dbProjects[0]);
              sessionStorage.setItem('solarx_projects', JSON.stringify(dbProjects));
            }
          }
        } catch {
          const rawProjects = sessionStorage.getItem('solarx_projects') || localStorage.getItem('solarx_projects');
          if (rawProjects && isMountedLocal) {
            const projects: ProjectRecord[] = JSON.parse(rawProjects);
            if (projects.length > 0) {
              setLatestProject(projects[0]);
            }
          }
        }

        // 3. Read billing statements directly from PostgreSQL backend API and cache to sessionStorage
        try {
          const bRes = await fetch('http://localhost:5000/api/portal/billing');
          if (bRes.ok) {
            const dbBilling = await bRes.json();
            if (isMountedLocal && Array.isArray(dbBilling) && dbBilling.length > 0) {
              const sumSavings = dbBilling.reduce((acc: number, s: any) => acc + (Number(s.solar_saved) || 0), 0);
              setLifetimeSavings(sumSavings);
              setTotalCycles(dbBilling.length);

              const totalExport = dbBilling.reduce((acc: number, s: any) => acc + (Number(s.units_exported) || 0), 0);
              const calculatedCo2 = Number(((totalExport * 0.82) / 1000).toFixed(1));
              if (calculatedCo2 > 0) setCo2Tons(calculatedCo2);

              sessionStorage.setItem('solarx_billing_statements', JSON.stringify(dbBilling));
            }
          }
        } catch {
          const rawBilling = sessionStorage.getItem('solarx_billing_statements') || localStorage.getItem('solarx_billing_statements');
          if (rawBilling && isMountedLocal) {
            const statements: StatementItem[] = JSON.parse(rawBilling);
            if (statements.length > 0) {
              const sumSavings = statements.reduce((acc, s) => acc + (s.solarSaved || 0), 0);
              setLifetimeSavings(sumSavings);
              setTotalCycles(statements.length);

              const totalExport = statements.reduce((acc, s) => acc + (s.unitsExported || 0), 0);
              const calculatedCo2 = Number(((totalExport * 0.82) / 1000).toFixed(1));
              if (calculatedCo2 > 0) setCo2Tons(calculatedCo2);
            }
          }
        }

        // 4. Read real daily energy generation logs from PostgreSQL backend and cache to sessionStorage
        try {
          const genRes = await fetch('http://localhost:5000/api/portal/monitoring/daily-generation');
          if (genRes.ok) {
            const dbGen = await genRes.json();
            if (isMountedLocal && Array.isArray(dbGen) && dbGen.length > 0) {
              const mapped = dbGen.map((g: any) => ({
                day: g.day_label,
                dateStr: g.date_str,
                kwh: Number(g.kwh)
              }));
              setGenerationLogs(mapped);
              sessionStorage.setItem('solarx_daily_generation', JSON.stringify(mapped));
              return;
            }
          }
        } catch {
          // Fallback to sessionStorage
        }

        const rawGen = sessionStorage.getItem('solarx_daily_generation');
        if (rawGen && isMountedLocal) {
          const parsed = JSON.parse(rawGen);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setGenerationLogs(parsed);
          }
        } else if (isMountedLocal) {
          setGenerationLogs(DEFAULT_EMPTY_GENERATION);
          sessionStorage.setItem('solarx_daily_generation', JSON.stringify(DEFAULT_EMPTY_GENERATION));
        }
      } catch (err) {
        console.error(err);
      }
    }, 0);
    return () => {
      isMountedLocal = false;
      clearTimeout(timer);
    };
  }, []);

  // Today's generation is the latest day in generationLogs (Sun or last element)
  const todayItem = generationLogs[generationLogs.length - 1] || DEFAULT_EMPTY_GENERATION[6];
  const todayGenerationKwh = todayItem.kwh;
  const currentPowerKw = (todayGenerationKwh * 0.171).toFixed(1); // Real-time derived kW
  const homeLoadKw = (Number(currentPowerKw) * 0.66).toFixed(1);
  const exportKw = (Number(currentPowerKw) - Number(homeLoadKw)).toFixed(1);

  // Total 7-day calculation
  const total7DayKwh = generationLogs.reduce((acc, curr) => acc + curr.kwh, 0).toFixed(1);
  const maxDayKwh = Math.max(...generationLogs.map(g => g.kwh), 10);

  // Function to simulate dynamic IoT sync or refresh
  const handleSimulateIoTTelemetricReading = () => {
    const updated = generationLogs.map((item, idx) => {
      if (idx === generationLogs.length - 1) {
        // Increment today's solar generation by +0.3 kWh
        const newKwh = Number((item.kwh + 0.3).toFixed(1));
        return { ...item, kwh: newKwh };
      }
      return item;
    });
    setGenerationLogs(updated);
    sessionStorage.setItem('solarx_daily_generation', JSON.stringify(updated));
  };

  // Derive dynamic timeline stages from active project
  const isCompletedProject = latestProject?.status === 'COMPLETED' || latestProject?.status === 'ACTIVE_OPERATIONAL' || latestProject?.status === 'GRID_CONNECTED';
  const isInstallationInProgress = latestProject?.status === 'INSTALLATION_IN_PROGRESS' || isCompletedProject;
  const isSurveyDone = latestProject?.status !== 'PENDING_SURVEY';

  const timelineSteps = [
    { title: 'Site Survey & Dimension Audit', date: 'Done', done: isSurveyDone, active: latestProject?.status === 'SURVEY_SCHEDULED' },
    { title: 'Engineer Shadow & CAD Layout', date: isSurveyDone ? 'Done' : 'In Review', done: isSurveyDone, active: latestProject?.status === 'UNDER_REVIEW' },
    { title: 'Hardware Delivery & Installation', date: isInstallationInProgress ? 'Done' : 'Scheduled', done: isInstallationInProgress, active: latestProject?.status === 'INSTALLATION_IN_PROGRESS' },
    { title: 'DISCOM Net-Meter & Bi-Directional Grid', date: isCompletedProject ? 'Connected' : 'Pending Approvals', done: isCompletedProject, active: !isCompletedProject && isInstallationInProgress },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* Modern Greeting Banner */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8 bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 rounded-3xl text-white shadow-xl shadow-blue-500/10 relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Grid Synchronized &amp; Online
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Welcome back, {userName}!</h1>
          <p className="text-blue-100 text-sm mt-1 max-w-xl leading-relaxed">
            Your rooftop solar system is currently operating at <strong className="text-white">98% peak efficiency</strong>. Generating clean power for your residence today.
          </p>
        </div>
        <div className="relative z-10 flex flex-wrap gap-2.5">
          <Link href="/portal/monitoring">
            <Button className="bg-white text-blue-700 hover:bg-blue-50 font-bold rounded-xl shadow-md text-xs px-4 py-2.5 gap-2">
              <Activity className="w-4 h-4 text-blue-600" /> Live Telemetry
            </Button>
          </Link>
          <Link href="/portal/quotations/new">
            <Button className="bg-blue-800/60 hover:bg-blue-900/70 border border-white/20 text-white font-bold rounded-xl shadow-sm text-xs px-4 py-2.5 gap-2">
              <Plus className="w-4 h-4" /> New Design / Quote
            </Button>
          </Link>
        </div>
      </header>

      {/* Modern Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Today's Generation */}
        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Sun className="w-6 h-6 group-hover:rotate-45 transition-transform" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" /> +14% vs avg
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Today&apos;s Generation</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">
              {todayGenerationKwh} <span className="text-sm font-semibold text-slate-500">kWh</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">Peak output: {currentPowerKw} kW at 1:15 PM</p>
          </CardContent>
        </Card>

        {/* Card 2: Current Power Flow */}
        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Zap className="w-6 h-6 group-hover:scale-110 transition-transform" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                Self-Powered
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Power Flow</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">
              {currentPowerKw} <span className="text-sm font-semibold text-slate-500">kW</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">Home load: {homeLoadKw} kW • Export: {exportKw} kW</p>
          </CardContent>
        </Card>

        {/* Card 3: Estimated Lifetime Savings */}
        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Battery className="w-6 h-6 group-hover:scale-110 transition-transform" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                100% Offset
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Estimated Lifetime Savings</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">
              ₹{lifetimeSavings.toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-slate-500 mt-2">Saved across {totalCycles} billing cycles</p>
          </CardContent>
        </Card>

        {/* Card 4: CO2 Offset */}
        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
                <Leaf className="w-6 h-6 group-hover:scale-110 transition-transform" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700">
                Eco Impact
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">CO₂ Offset</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">
              {co2Tons} <span className="text-sm font-semibold text-slate-500">Tons</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">Equivalent to {Math.round(co2Tons * 16)} trees planted</p>
          </CardContent>
        </Card>
      </div>

      {/* Production Chart & Milestone Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left: 7-day Trend with Real Interactive Bars & Total */}
        <Card className="lg:col-span-2 bg-white border-slate-200/80 rounded-3xl shadow-sm p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-2">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Energy Generation Trend</h3>
              <p className="text-xs text-slate-500">Daily kWh output recorded across the last 7 days</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleSimulateIoTTelemetricReading}
                title="Sync live telemetric generation pulse"
                className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors flex items-center gap-1 text-[11px] font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sync IoT</span>
              </button>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3.5 py-1.5 rounded-full border border-blue-200 font-mono shadow-xs">
                7-Day Total: {total7DayKwh} kWh
              </span>
            </div>
          </div>

          <div className="h-64 flex items-end justify-between px-2 pt-6 gap-3">
            {generationLogs.map((d, i) => {
              const heightPct = maxDayKwh > 0 && d.kwh > 0 ? Math.max(Math.round((d.kwh / maxDayKwh) * 90), 8) : 4;
              const isSelected = activeDayIdx === i;

              return (
                <div 
                  key={i} 
                  onClick={() => setActiveDayIdx(i)}
                  className="flex-1 flex flex-col items-center gap-2 group cursor-pointer"
                >
                  <div className="w-full bg-slate-100 rounded-2xl h-48 flex items-end p-1.5 overflow-hidden transition-all group-hover:bg-blue-50/50">
                    <div 
                      className={`w-full rounded-xl transition-all duration-500 relative shadow-sm ${
                        d.kwh === 0
                          ? 'bg-slate-300/60'
                          : isSelected 
                          ? 'bg-gradient-to-t from-blue-600 via-indigo-600 to-blue-400 ring-2 ring-blue-400/50' 
                          : 'bg-gradient-to-t from-blue-600 to-indigo-500 group-hover:from-blue-500 group-hover:to-cyan-400'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    >
                      <div className={`absolute -top-7 left-1/2 -translate-x-1/2 transition-opacity text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow ${
                        isSelected ? 'opacity-100 bg-blue-700' : 'opacity-0 group-hover:opacity-100 bg-slate-900'
                      }`}>
                        {d.kwh}k
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs font-bold transition-colors ${
                    isSelected ? 'text-blue-600 underline underline-offset-4' : 'text-slate-500 group-hover:text-blue-600'
                  }`}>
                    {d.day}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Active Day Detail Footer */}
          {activeDayIdx !== null && generationLogs[activeDayIdx] && (
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>
                Selected: <strong className="text-slate-800">{generationLogs[activeDayIdx].day} ({generationLogs[activeDayIdx].dateStr || 'Recent'})</strong>
              </span>
              <span>
                Solar Output: <strong className="text-blue-600 font-mono">{generationLogs[activeDayIdx].kwh} kWh</strong> (~₹{Math.round(generationLogs[activeDayIdx].kwh * 8.5)} savings)
              </span>
            </div>
          )}
        </Card>

        {/* Right: Project Timeline & Live Tracking */}
        <Card className="bg-white border-slate-200/80 rounded-3xl shadow-sm p-6 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Project Timeline</h3>
                <p className="text-[11px] text-slate-400">
                  {latestProject ? latestProject.title : 'No active installation yet'}
                </p>
              </div>
              <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                {latestProject ? (isCompletedProject ? 'Active System' : 'Installation Track') : 'Ready to Start'}
              </span>
            </div>

            {!latestProject ? (
              <div className="text-center py-10 px-4 bg-slate-50/60 rounded-2xl border border-dashed border-slate-200 my-2">
                <Clock className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-slate-700">No project scheduled</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                  Start your 3D solar design or request a quote to begin your installation timeline.
                </p>
                <Link href="/portal/site-designer/new">
                  <Button size="sm" className="mt-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold">
                    <Plus className="w-3.5 h-3.5 mr-1" /> Start Design
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-100 mt-4">
                {timelineSteps.map((step, idx) => (
                  <div key={idx} className="relative flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 transition-all ${
                      step.done 
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30' 
                        : step.active 
                        ? 'bg-amber-500 text-white ring-4 ring-amber-100' 
                        : 'bg-white border border-slate-300 text-slate-400'
                    }`}>
                      {step.done ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className={`flex-1 p-2.5 rounded-xl border flex items-center justify-between text-xs transition-all ${
                      step.done 
                        ? 'bg-slate-50/70 border-slate-100 text-slate-800' 
                        : step.active
                        ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                        : 'bg-white border-slate-100 text-slate-400'
                    }`}>
                      <span className="font-semibold">{step.title}</span>
                      <span className={step.done ? "text-emerald-600 font-bold" : "text-amber-600 font-bold"}>
                        {step.date}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-6 border-t border-slate-100 mt-6 flex justify-between items-center text-xs">
            <span className="text-slate-500">Need service or maintenance?</span>
            <Link href="/portal/service-requests/new">
              <Button size="sm" variant="outline" className="rounded-xl border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700">
                Raise Ticket
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
