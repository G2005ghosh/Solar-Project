'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  HardHat, 
  Sun, 
  Zap, 
  ShieldCheck, 
  Layers
} from 'lucide-react';

  interface ProjectRecord {
    id: string;
    user_id?: string | null;
    title: string;
    address?: string;
    status: string;
    phase?: string;
    submittedDate?: string;
    submitted_date?: string;
    panels?: string | number;
    panel_type?: string;
    inverter_type?: string;
    roof_type?: string;
    estimatedSavings?: string;
    netPayable?: string;
    net_payable?: string;
    totalAmount?: string;
    total_amount?: string;
    subsidy?: string | number;
    assignedTo?: string;
    assigned_to?: string;
    quoteRef?: string;
  }

interface QuotationRecord {
  id: string;
  project?: string;
  systemSize?: string;
  panelType?: string;
  inverterType?: string;
  roofType?: string;
  panelCount?: string;
  grossPrice?: string;
  subsidy?: string;
  bomSummary?: string;
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const projectId = resolvedParams?.id || 'PRJ-1042';

  const [project, setProject] = useState<ProjectRecord | null>(null);
  const [quoteDetails, setQuoteDetails] = useState<QuotationRecord | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchProjectData() {
      try {
        // Try PostgreSQL Backend API first
        const res = await fetch(`http://localhost:5000/api/portal/projects/${projectId}`);
        if (res.ok) {
          const dbProject = await res.json();
          if (isMounted && dbProject) {
            setProject(dbProject);
            return;
          }
        }
      } catch (err) {
        console.warn('Backend project details fetch failed, falling back to local state:', err);
      }

      // Fallback to sessionStorage
      try {
        const rawProjects = sessionStorage.getItem('apnasolar_projects');
        const projectsList: ProjectRecord[] = rawProjects ? JSON.parse(rawProjects) : [];
        const foundProject = projectsList.find(p => p.id === projectId) || {
          id: projectId,
          title: 'Residential Rooftop 6.5 kWp',
          address: 'Plot 42, Green Valley Enclave, Sector 8',
          status: 'SURVEY_SCHEDULED',
          phase: 'survey',
          submittedDate: 'Oct 01, 2026',
          panels: '13',
          estimatedSavings: '₹54,000 / yr',
          assignedTo: 'Rajesh Kumar (Lead Tech)',
        };
        if (isMounted) setProject(foundProject);

        const rawQuotes = sessionStorage.getItem('apnasolar_quotations');
        if (rawQuotes && isMounted) {
          const quotes: QuotationRecord[] = JSON.parse(rawQuotes);
          const foundQuote = quotes.find(q => 
            (foundProject.quoteRef && q.id === foundProject.quoteRef) ||
            q.id === projectId.replace('PRJ-', 'QTN-')
          );
          if (foundQuote) {
            setQuoteDetails(foundQuote);
          }
        }
      } catch (err) {
        console.error(err);
      }
    }

    fetchProjectData();
    return () => { isMounted = false; };
  }, [projectId]);

  if (!project) return null;

  // Determine milestone state based on project status or phase
  const isSurveyPhase = project.phase === 'survey' || project.status === 'SURVEY_SCHEDULED' || project.status === 'SITE_SURVEY';
  const isQuotationPhase = project.phase === 'quotation' || project.status === 'QUOTE_SENT' || project.status === 'UNDER_REVIEW';
  const isInstallationPhase = project.phase === 'installation' || project.status === 'INSTALLATION_IN_PROGRESS';
  const isCompleted = project.status === 'COMPLETED' || project.status === 'ACTIVE_OPERATIONAL';

  const milestones = [
    {
      name: 'Self-Design Submitted',
      date: project.submittedDate || 'Oct 01, 2026',
      done: true,
      active: false,
      desc: `Engineered roof orientation with ${project.panels || 12} panels mapped.`
    },
    {
      name: 'Admin Feasibility Review',
      date: 'Completed',
      done: true,
      active: false,
      desc: 'Local DISCOM substation capacity verified & technical crew assigned.'
    },
    {
      name: 'Site Physical Survey',
      date: isSurveyPhase ? 'In Progress' : 'Completed',
      done: !isSurveyPhase,
      active: isSurveyPhase,
      desc: `Field installer will verify tilt angles, shadow-free azimuth & roof structure.`
    },
    {
      name: 'Official Quotation & Advance',
      date: (isQuotationPhase || isSurveyPhase) ? 'Pending Survey' : 'Approved',
      done: !isSurveyPhase && !isQuotationPhase,
      active: isQuotationPhase,
      desc: 'Bill of Materials (BOM), government subsidy approval & equipment allocation.'
    },
    {
      name: 'DISCOM & Grid Commissioning',
      date: isCompleted ? 'Commissioned' : 'Pending Approvals',
      done: isCompleted,
      active: isInstallationPhase,
      desc: 'Bi-directional net-meter synchronization & green energy generation.'
    },
  ];

  const systemCapacity = quoteDetails?.systemSize || (typeof project.panels === 'number' || (typeof project.panels === 'string' && !isNaN(Number(project.panels))) ? `${(Number(project.panels) * 0.54).toFixed(1)} kWp` : '6.5 kWp');
  const panelDescription = quoteDetails?.panelType ? `${quoteDetails.panelCount || project.panels || 12} x ${quoteDetails.panelType}` : (project.panel_type ? `${project.panels || 12} x ${project.panel_type}` : `${project.panels || 12} x 540W Mono PERC`);
  const inverterDescription = quoteDetails?.inverterType ? `${quoteDetails.systemSize || '6'} kW ${quoteDetails.inverterType} Inverter` : (project.inverter_type ? project.inverter_type : '6 kW Hybrid Solar Inverter');
  const estimatedSubsidy = quoteDetails?.subsidy 
    ? `₹${parseFloat(quoteDetails.subsidy).toLocaleString('en-IN')}` 
    : (project.subsidy ? `₹${parseFloat(String(project.subsidy)).toLocaleString('en-IN')}` : '₹78,000');
  const assignedTechnician = project.assigned_to || project.assignedTo || 'Rajesh Kumar (Lead Tech)';

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Navigation */}
      <Link href="/portal/projects" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to My Projects
      </Link>

      {/* Main Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{project.title}</h1>
            <span className="px-2.5 py-0.5 text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200 rounded-lg">
              {project.id}
            </span>
          </div>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">{project.address || 'Plot 42, Green Valley Enclave, Sector 8'}</p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/portal/site-designer">
            <Button variant="outline" className="border-slate-300 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold gap-2 shadow-sm">
              <Layers className="w-3.5 h-3.5 text-blue-600" /> Open in Designer
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left: Milestone Roadmap */}
        <div className="md:col-span-7 space-y-6">
          <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/70 border-b border-slate-100 py-4 px-6 flex flex-row items-center justify-between">
              <CardTitle className="text-slate-900 text-sm font-bold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                Project Milestone Roadmap
              </CardTitle>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Real-Time Tracking
              </span>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-6 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200/80">
                {milestones.map((m, idx) => (
                  <div key={idx} className="relative flex items-start gap-4 group">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 transition-all ${
                      m.done 
                        ? 'bg-blue-600 text-white shadow-sm' 
                        : m.active 
                        ? 'bg-amber-500 text-white ring-4 ring-amber-100 shadow-md' 
                        : 'bg-white text-slate-400 border border-slate-300'
                    }`}>
                      {m.done ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : m.active ? (
                        <Clock className="w-4 h-4" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-slate-300" />
                      )}
                    </div>
                    <div className={`flex-1 p-4 rounded-xl border transition-all ${
                      m.active 
                        ? 'bg-amber-50/50 border-amber-200/80 shadow-sm' 
                        : m.done 
                        ? 'bg-slate-50/70 border-slate-200/60' 
                        : 'bg-white border-slate-200/60 opacity-80'
                    }`}>
                      <div className="flex items-center justify-between gap-2">
                        <h4 className={`font-bold text-xs sm:text-sm ${m.active ? 'text-amber-900' : 'text-slate-900'}`}>
                          {m.name}
                        </h4>
                        <span className={`text-[11px] font-medium whitespace-nowrap ${
                          m.active ? 'text-amber-700 font-bold bg-amber-100/70 px-2 py-0.5 rounded-md' : 'text-slate-400'
                        }`}>
                          {m.date}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{m.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Real Specs & Assigned Technician */}
        <div className="md:col-span-5 space-y-5">
          {/* System Specs Card */}
          <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/70 border-b border-slate-100 py-3.5 px-5">
              <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Sun className="w-4 h-4 text-blue-600" /> System Specifications
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-3.5 text-xs">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                <span className="text-slate-500 font-medium">System Capacity</span>
                <span className="font-extrabold text-slate-900 text-sm">{systemCapacity}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                <span className="text-slate-500 font-medium">PV Modules</span>
                <span className="font-bold text-slate-800 text-right">{panelDescription}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                <span className="text-slate-500 font-medium">Inverter Setup</span>
                <span className="font-bold text-slate-800 text-right">{inverterDescription}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Central Subsidy (DBT)</span>
                <span className="font-extrabold text-emerald-600 text-sm">{estimatedSubsidy}</span>
              </div>
            </CardContent>
          </Card>

          {/* Assigned Field Crew Card */}
          <Card className="bg-gradient-to-br from-blue-50/90 to-indigo-50/60 border-blue-200/80 rounded-2xl shadow-sm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-blue-900 font-bold text-xs uppercase tracking-wider">
                <HardHat className="w-4 h-4 text-blue-600" /> Assigned Lead Surveyor
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white shadow-xs">
                Active
              </span>
            </div>
            <p className="text-xs text-blue-950 leading-relaxed">
              Certified installer <strong>{assignedTechnician}</strong> has been allocated to conduct physical roof analysis, shadow shading simulations, and structural verification.
            </p>
            <div className="pt-2 border-t border-blue-200/60 flex items-center justify-between text-[11px] text-blue-800">
              <span className="flex items-center gap-1 font-semibold">
                <Zap className="w-3.5 h-3.5 text-amber-500" /> Safety Certified
              </span>
              <span className="font-mono">Window: 10:00 AM - 1:00 PM</span>
            </div>
          </Card>

          {/* Guarantee Badge */}
          <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold text-slate-800">Tier-1 Guaranteed Installation</p>
              <p className="text-[11px] text-slate-400">25-Year linear performance warranty &amp; comprehensive EPC compliance.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
