"use client";
import { JobPhaseRenderer } from "../JobPhaseRenderer";
import { useParams } from "next/navigation";

export default function InspectionPage() {
  const params = useParams();
  return <JobPhaseRenderer projectId={params.id as string} currentPath="inspection" />;
}
