"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";

const STATUS_TO_PATH: Record<string, string> = {
  "Site Survey": "survey",
  "Permitting": "permitting",
  "Installation": "installation",
  "Inspection": "inspection",
  "Commissioning": "commissioning",
  "Completed": "completed"
};

export default function JobsRedirect() {
  const router = useRouter();

  useEffect(() => {
    const savedTeam = localStorage.getItem("solarx_field_team");
    if (savedTeam) {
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
    }
  }, [router]);

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-24 text-center mt-20">
      <AlertCircle className="w-16 h-16 text-slate-300 mx-auto mb-4 animate-pulse" />
      <h1 className="text-3xl font-extrabold text-slate-900">Loading Workspace...</h1>
    </div>
  );
}
