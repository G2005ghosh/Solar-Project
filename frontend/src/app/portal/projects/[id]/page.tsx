'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CheckCircle2, Calendar, HardHat, FileCheck, ShieldCheck } from 'lucide-react';
import { CustomerFacingLabels } from '@shared/workflow/labels';
import { ProjectStatus } from '@shared/workflow/statuses';

export default function ProjectDetailPage({ params }: { params: { id: string } }) {
  const projectId = params?.id || 'PRJ-1042';

  const milestones = [
    { name: 'Self-Design Submitted', date: 'Oct 01, 2026', done: true, desc: 'Drawn 13 panels on rooftop.' },
    { name: 'Admin Feasibility Review', date: 'Oct 02, 2026', done: true, desc: 'Service area verified & survey assigned.' },
    { name: 'Site Physical Survey', date: 'Scheduled: Oct 05, 2026', done: false, active: true, desc: 'Installer will verify roof tilt & obstacle heights.' },
    { name: 'Official Quotation', date: 'Pending Survey', done: false, desc: 'Detailed BOM and finalized pricing.' },
    { name: 'DISCOM & Installation', date: 'Pending Approval', done: false, desc: 'Paperwork, net metering & commissioning.' },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <Link href="/portal/projects" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to My Projects
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-slate-900">Project Details</h1>
            <span className="px-2.5 py-1 text-xs font-mono font-semibold bg-blue-100 text-blue-800 rounded-md">
              {projectId}
            </span>
          </div>
          <p className="text-slate-500 mt-1">Plot 42, Green Valley Enclave, Sector 8</p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/portal/site-designer">
            <Button variant="outline" className="border-slate-300">Open in Designer</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-slate-900 text-lg">Project Milestone Roadmap</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200">
                {milestones.map((m, idx) => (
                  <div key={idx} className="relative flex items-start gap-4">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 ${
                      m.done 
                        ? 'bg-blue-600 text-white' 
                        : m.active 
                        ? 'bg-amber-500 text-white animate-pulse' 
                        : 'bg-slate-100 text-slate-400 border border-slate-300'
                    }`}>
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="flex-1 bg-slate-50 border border-slate-100 p-3.5 rounded-xl">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-slate-900 text-sm">{m.name}</h4>
                        <span className="text-xs text-slate-500">{m.date}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{m.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-slate-500 uppercase tracking-wider">System Specifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">System Size</span>
                <span className="font-semibold text-slate-800">6.5 kWp</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Panels</span>
                <span className="font-semibold text-slate-800">13 x 500W Mono Perc</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Inverter</span>
                <span className="font-semibold text-slate-800">6 kW String Inverter</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Estimated Subsidy</span>
                <span className="font-semibold text-emerald-600">₹78,000</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-blue-50 border-blue-200 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-blue-900 text-sm font-bold flex items-center gap-2">
                <HardHat className="w-4 h-4 text-blue-700" /> Assigned Surveyor
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-blue-800 space-y-2">
              <p>Installer <strong>Rajesh Kumar</strong> has been assigned to visit your property on Oct 05, 2026 between 10:00 AM - 1:00 PM.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
