"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Wrench, AlertCircle } from "lucide-react";

const STATUS_TO_PATH: Record<string, string> = {
  "Site Survey": "survey",
  "Permitting": "permitting",
  "Installation": "installation",
  "Inspection": "inspection",
  "Commissioning": "commissioning",
  "Completed": "completed",
  "SURVEY_SCHEDULED": "survey",
  "COMPLETED": "completed"
};

export default function JobsRedirect() {
  const router = useRouter();
  const [noAssignment, setNoAssignment] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function routeToJob() {
      try {
        const liveJobs = await api.get<any[]>('/installer/jobs/assigned');
        if (isMounted && Array.isArray(liveJobs) && liveJobs.length > 0) {
          const firstJob = liveJobs[0];
          const path = STATUS_TO_PATH[firstJob.stage || firstJob.status] || "survey";
          router.replace(`/installer/job/${firstJob.id}/${path}`);
          return;
        }
      } catch (err) {
        console.warn('Backend installer job routing error:', err);
      }

      const savedTeam = localStorage.getItem("solarx_field_team");
      if (savedTeam && isMounted) {
        try {
          const team = JSON.parse(savedTeam);
          if (team.length > 0 && team[0].assignedProjectId) {
            const savedProjects = localStorage.getItem("solarx_projects");
            if (savedProjects) {
              const projects = JSON.parse(savedProjects);
              const project = projects.find((p: { id: string; status: string }) => p.id === team[0].assignedProjectId);
              if (project) {
                const path = STATUS_TO_PATH[project.status] || "survey";
                router.replace(`/installer/job/${project.id}/${path}`);
                return;
              }
            }
          }
        } catch {
          // ignore
        }
      }

      if (isMounted) {
        setNoAssignment(true);
      }
    }

    routeToJob();
    return () => { isMounted = false; };
  }, [router]);

  if (!noAssignment) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 font-medium">Loading workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-20 text-center space-y-6">
      <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
        <Wrench className="w-10 h-10 text-slate-400" />
      </div>
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">No Active Assignment</h1>
        <p className="text-slate-500 mt-2 text-base">
          You have not been assigned to any project yet. Your team manager will dispatch you once a job is ready.
        </p>
      </div>
      <div className="bg-amber-50 border border-amber-200 rounded-2xl px-6 py-4 flex items-start gap-3 text-left">
        <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
        <p className="text-amber-700 text-sm font-medium">
          Once you are assigned by your business manager, your workspace will automatically appear here.
        </p>
      </div>
    </div>
  );
}
