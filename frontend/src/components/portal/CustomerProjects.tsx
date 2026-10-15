'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Clock, ArrowRight, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';
import { CustomerFacingLabels } from '@shared/workflow/labels';
import { ProjectStatus } from '@shared/workflow/statuses';

interface ProjectItem {
  id: string;
  title: string;
  address: string;
  status: ProjectStatus | string;
  submittedDate: string;
  panels: number | string;
  estimatedSavings: string;
}

const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'PRJ-1042',
    title: 'Residential Rooftop 6.5 kWp',
    address: 'Plot 42, Green Valley Enclave, Sector 8',
    status: ProjectStatus.UNDER_REVIEW,
    submittedDate: 'Oct 01, 2026',
    panels: 13,
    estimatedSavings: '₹54,000 / yr',
  },
  {
    id: 'PRJ-0988',
    title: 'Farmhouse Installation 3.0 kWp',
    address: 'Survey No. 12, Riverside Farm',
    status: ProjectStatus.SURVEY_SCHEDULED,
    submittedDate: 'Sep 24, 2026',
    panels: 6,
    estimatedSavings: '₹28,500 / yr',
  },
];

export const CustomerProjects = () => {
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem('solarx_projects');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setProjects([...parsed, ...DEFAULT_PROJECTS.filter(d => !parsed.some((p: ProjectItem) => p.id === d.id))]);
            return;
          }
        }
      } catch (e) {
        console.error(e);
      }
      setProjects(DEFAULT_PROJECTS);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleDeleteProject = (projectId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = projects.filter(p => p.id !== projectId);
    setProjects(updated);
    try {
      localStorage.setItem('solarx_projects', JSON.stringify(updated));
    } catch (err) {
      console.error(err);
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
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">My Solar Projects</h2>
          <p className="text-slate-600 mt-1">Track real-time progress and milestones for all your roof projects.</p>
        </div>
        <Link href="/portal/site-designer/new">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2 shadow-sm rounded-xl">
            <Plus className="w-4 h-4" /> New Solar Design
          </Button>
        </Link>
      </div>

      <div className="grid gap-6">
        {projects.map((project) => (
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-3 my-2 border-y border-slate-100 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Submitted</span>
                  <span className="font-semibold text-slate-800">{project.submittedDate}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Panels</span>
                  <span className="font-semibold text-slate-800">{project.panels} Modules</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Est. Annual Savings</span>
                  <span className="font-semibold text-emerald-600">{project.estimatedSavings}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Stage</span>
                  <span className="font-semibold text-slate-800">Stage B: Review</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  title="Delete project"
                  onClick={(e) => handleDeleteProject(project.id, e)}
                  className="w-8 h-8 rounded-lg text-slate-300 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <Link href={`/portal/projects/${project.id}`}>
                  <Button variant="outline" size="sm" className="gap-1.5 text-blue-600 border-blue-200 hover:bg-blue-50">
                    View Project Details <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default CustomerProjects;
