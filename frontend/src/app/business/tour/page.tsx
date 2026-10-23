"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function TourPage() {
  const router = useRouter();

  useEffect(() => {
    // Set tour state and redirect to dashboard to start
    sessionStorage.setItem("apnasolar_tour_active", "true");
    sessionStorage.setItem("apnasolar_tour_step", "0");
    sessionStorage.setItem("apnasolar_tour_active", "true");
    sessionStorage.setItem("apnasolar_tour_step", "0");
    router.replace("/business/dashboard");
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[60vh] text-slate-500">
      <Loader2 className="w-8 h-8 animate-spin mb-4 text-blue-600" />
      <p className="font-semibold text-sm">Starting workspace tour...</p>
    </div>
  );
}