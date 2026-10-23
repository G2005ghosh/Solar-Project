"use client";
import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";

const STATUS_TO_PATH: Record<string, string> = {
  "Site Survey": "survey",
  "Permitting": "permitting",
  "Installation": "installation",
  "Inspection": "inspection",
  "Commissioning": "commissioning",
  "Completed": "completed"
};

export default function JobIdRedirect() {
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    const savedProjects = sessionStorage.getItem("apnasolar_projects");
    if (savedProjects) {
      try {
        const projects = JSON.parse(savedProjects);
        const project = projects.find((p: { id: string; status: string }) => p.id === params.id);
        if (project) {
          const path = STATUS_TO_PATH[project.status] || "survey";
          router.replace(`/installer/job/${params.id}/${path}`);
          return;
        }
      } catch {}
    }
    // Fallback if project not found
    router.replace("/installer/schedule");
  }, [router, params.id]);

  return null;
}
