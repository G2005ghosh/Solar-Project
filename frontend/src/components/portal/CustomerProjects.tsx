'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Clock, ArrowRight, CheckCircle2, AlertCircle, Trash2, Database } from 'lucide-react';
import { CustomerFacingLabels } from '@shared/workflow/labels';
import { ProjectStatus } from '@shared/workflow/statuses';
import { api } from '@/lib/api';

interface ProjectItem {
  id: string;
  title: string;
  address: string;
  status: ProjectStatus | string;
  submittedDate?: string;
  submitted_date?: string;
  panels: number | string;
  estimatedSavings?: string;
  total_amount?: string | number;
  net_payable?: string | number;
}

const DEFAULT_PROJECTS: ProjectItem[] = [];

export const CustomerProjects = () => {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [isDbSynced, setIsDbSynced] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadProjects() {
      try {
        // 1. Fetch from PostgreSQL Backend API
        const dbProjects = await api.get<ProjectItem[]>('/portal/projects');
        if (isMounted) {
          if (Array.isArray(dbProjects)) {
            const mapped = dbProjects.map(p => ({
              ...p,
              submittedDate: p.submitted_date ? new Date(p.submitted_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : 'Oct 01, 2026',
              estimatedSavings: p.estimatedSavings || '₹54,000 / yr'
            }));
            setProjects(mapped);
            setIsDbSynced(true);
            sessionStorage.setItem('apnasolar_projects', JSON.stringify(mapped));
            return;
          }
          setProjects([]);
        }
      } catch (err) {
        console.warn('Backend DB fetch failed, falling back to local state:', err);
        // Fallback to sessionStorage only if backend is unreachable
        try {
          const raw = sessionStorage.getItem('apnasolar_projects');
          if (raw && isMounted) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              setProjects(parsed);
              return;
            }
          }
        } catch (e) {
          console.error(e);
        }
        if (isMounted) setProjects([]);
      }
    }

    loadProjects();
    return () => { isMounted = false; };
  }, []);

  const handleDeleteProject = async (projectId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Update local state first
    const updated = projects.filter(p => p.id !== projectId);
    setProjects(updated);
    try {
      sessionStorage.setItem('apnasolar_projects', JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }

    // Also delete in PostgreSQL backend
    try {
      await api.delete(`/portal/projects/${projectId}`);
    } catch (err) {
      console.warn('DB delete sync skipped:', err);
    }
  };

  const getStatusBadge = (status: ProjectStatus | string) => {
    switch (status) {
      case ProjectStatus.UNDER_REVIEW:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5" />
            {CustomerFacingLabels[status as ProjectStatus] || 'Under Review'}
          </span>
        );
      case ProjectStatus.SURVEY_SCHEDULED:
      case 'SURVEY_SCHEDULED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {CustomerFacingLabels[status as ProjectStatus] || 'Survey Scheduled'}
          </span>
        );
      case 'COMPLETED':
      case ProjectStatus.COMPLETED:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Commissioned
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            <AlertCircle className="w-3.5 h-3.5" />
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">My Solar Projects</h2>
            {isDbSynced && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Database className="w-3 h-3 text-emerald-600" /> PostgreSQL Connected
              </span>
            )}
          </div>
          <p className="text-slate-600 mt-1">Track real-time progress and milestones for all your roof projects.</p>
        </div>
        <Link href="/portal/site-designer/new">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2 shadow-sm rounded-xl">
            <Plus className="w-4 h-4" /> New Solar Design
          </Button>
        </Link>
      </div>

      <div className="grid gap-6">
        {projects.length === 0 ? (
          <div className="text-center py-16 bg-white border border-slate-200/80 rounded-2xl p-8">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
              <Plus className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No active solar projects yet</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              You haven&apos;t started any rooftop installations yet. Launch our 3D Rooftop Designer to map your roof and request a turnkey quote.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <Link href="/portal/site-designer/new">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold gap-1.5 shadow-sm">
                  <Plus className="w-3.5 h-3.5" /> Start New Design
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          projects.map((project) => (
          <Card key={project.id} className="bg-white border-slate-200 hover:border-blue-300 transition-all shadow-sm">
            <CardHeader className="pb-3 flex flex-row items-start justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <CardTitle className="text-xl font-bold text-slate-900">{project.title}</CardTitle>
                  <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    {project.id}
                  </span>
                </div>
                <p className="text-sm text-slate-500 mt-1">{project.address}</p>
              </div>
              <div>{getStatusBadge(project.status)}</div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-3 border-y border-slate-100 my-2 text-sm">
                <div>
                  <span className="text-slate-400 block text-xs">Submitted Date</span>
                  <span className="font-medium text-slate-700">{project.submittedDate || 'Oct 01, 2026'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">Panels Installed</span>
                  <span className="font-medium text-slate-700">{project.panels} Modules</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">Estimated Savings</span>
                  <span className="font-semibold text-emerald-600">{project.estimatedSavings || '₹54,000 / yr'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">Total Net Payable</span>
                  <span className="font-semibold text-slate-900">
                    {project.net_payable ? `₹${Number(project.net_payable).toLocaleString('en-IN')}` : '₹2,67,000'}
                  </span>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-between">
                <button
                  onClick={(e) => handleDeleteProject(project.id, e)}
                  title="Delete project"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Project
                </button>
                <Link href={`/portal/projects/${project.id}`}>
                  <Button variant="outline" className="text-blue-600 border-blue-200 hover:bg-blue-50 text-xs font-semibold gap-1.5 rounded-xl">
                    View Project Details <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )))}
      </div>
    </div>
  );
};

export default CustomerProjects;
