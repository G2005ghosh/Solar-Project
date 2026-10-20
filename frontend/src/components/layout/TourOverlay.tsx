"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

const TOUR_STEPS = [
  {
    id: "tour-dashboard",
    title: "Your day starts here",
    desc: "Home brings together the work that needs your attention. Start with upcoming tasks, recent activity and the next action for each project.",
    path: "/business/dashboard",
  },
  {
    id: "tour-leads",
    title: "Leads & Customers",
    desc: "Manage your sales pipeline. Track inbound inquiries, assign leads to sales reps, and manage your entire customer database.",
    path: "/business/leads-customers",
  },
  {
    id: "tour-projects",
    title: "Project Command Center",
    desc: "Track every installation from site survey to commissioning. Assign field crews, manage BOMs, and handle project documents centrally.",
    path: "/business/projects",
  },
  {
    id: "tour-field",
    title: "Field Team Dispatch",
    desc: "Deploy your surveyors and installation crews. View live locations, assign work orders, and track time on site.",
    path: "/business/field-team",
  },
  {
    id: "tour-service",
    title: "Service Requests & AMC",
    desc: "Handle maintenance requests, warranty claims, and annual maintenance contracts for existing customers.",
    path: "/business/service-requests",
  },
  {
    id: "tour-quotes",
    title: "Quotations & Proposals",
    desc: "Generate professional solar proposals with accurate pricing, financing options, and ROI calculations.",
    path: "/business/quotations",
  },
  {
    id: "tour-finance",
    title: "Finance & Accounts",
    desc: "Keep track of all purchase orders, customer payments, GST filing, and export comprehensive financial reports.",
    path: "/business/finance-accounts",
  },
  {
    id: "tour-design",
    title: "Site Designer",
    desc: "Create roof layouts, run shadow analysis, and plan electrical diagrams with our advanced CAD tools.",
    path: "/business/site-designer",
  },
  {
    id: "tour-tools",
    title: "Engineering Tools",
    desc: "Access quick calculators for load assessment, string sizing, cable thickness, and subsidy estimations.",
    path: "/business/all-tools",
  },
  {
    id: "tour-ai",
    title: "Solar AI Assistant",
    desc: "Use AI to automate repetitive tasks, query project histories, and generate smart insights across your workspace.",
    path: "/business/solar-ai",
  },
  {
    id: "tour-insights",
    title: "Business Insights",
    desc: "Deep dive into your company's performance metrics with custom charts, revenue forecasting, and team analytics.",
    path: "/business/insights",
  },
  {
    id: "tour-settings",
    title: "Team & Settings",
    desc: "Manage user roles, configure integrations, update your company profile, and handle billing preferences.",
    path: "/business/team-settings",
  }
];

export default function TourOverlay() {
  const [isActive, setIsActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  const router = useRouter();
  const pathname = usePathname();

  const handleEndTour = useCallback(() => {
    sessionStorage.removeItem("solarx_tour_active");
    sessionStorage.removeItem("solarx_tour_step");
    localStorage.removeItem("solarx_tour_active");
    localStorage.removeItem("solarx_tour_step");
    setIsActive(false);
    setTargetRect(null);
  }, []);

  useEffect(() => {
    // Only check once or when session storage changes; if user is not in a tour, do not run repeatedly
    const checkTourState = () => {
      const active = (sessionStorage.getItem("solarx_tour_active") || localStorage.getItem("solarx_tour_active")) === "true";
      const step = parseInt(sessionStorage.getItem("solarx_tour_step") || localStorage.getItem("solarx_tour_step") || "0", 10);
      
      if (active !== isActive || step !== stepIndex) {
        setIsActive(active);
        setStepIndex(step);
      }
    };

    checkTourState();
    window.addEventListener("storage", checkTourState);
    return () => window.removeEventListener("storage", checkTourState);
  }, [isActive, stepIndex]);

  useEffect(() => {
    if (!isActive) {
      Promise.resolve().then(() => setTargetRect(null));
      return;
    }

    const currentStep = TOUR_STEPS[stepIndex];
    if (!currentStep) {
      Promise.resolve().then(() => {
        handleEndTour();
      });
      return;
    }

    // If we are not on the correct path for this step, navigate there
    if (pathname !== currentStep.path) {
      router.push(currentStep.path);
      return; // Will re-run after navigation
    }

    // Try to find the target element
    const findTarget = () => {
      const el = document.querySelector(`[data-tour="${currentStep.id}"]`);
      if (el) {
        setTargetRect(el.getBoundingClientRect());
      } else {
        setTargetRect(null);
      }
    };

    // Small delay to allow DOM to render
    const timeout = setTimeout(findTarget, 200);
    
    // Also update on resize and scroll
    window.addEventListener("resize", findTarget);
    window.addEventListener("scroll", findTarget, true);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("resize", findTarget);
      window.removeEventListener("scroll", findTarget, true);
    };
  }, [isActive, stepIndex, pathname, router, handleEndTour]);

  const handleNext = () => {
    if (stepIndex < TOUR_STEPS.length - 1) {
      sessionStorage.setItem("solarx_tour_step", (stepIndex + 1).toString());
      localStorage.setItem("solarx_tour_step", (stepIndex + 1).toString());
      setStepIndex(stepIndex + 1);
    } else {
      handleEndTour();
    }
  };

  if (!isActive) return null;

  const currentStep = TOUR_STEPS[stepIndex];
  if (!currentStep) return null;

  // Calculate spotlight coordinates (padded nicely without clipping through top or left)
  const pad = 4;
  const spotX = targetRect ? Math.max(4, targetRect.left - pad) : 0;
  const spotY = targetRect ? Math.max(4, targetRect.top - pad) : 0;
  const spotW = targetRect ? targetRect.width + pad * 2 : 0;
  const spotH = targetRect ? targetRect.height + pad * 2 : 0;

  // Calculate popover positioning safely within viewport (ensuring bottom buttons never get cut off)
  const popoverLeft = targetRect 
    ? Math.min(window.innerWidth - 370, Math.max(20, targetRect.right + 20))
    : 100;
  // Ensure the card has at least 16px margin from the viewport bottom (typical height is ~380px)
  const popoverTop = targetRect
    ? Math.max(16, Math.min(window.innerHeight - 440, targetRect.top - 12))
    : 100;

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none overflow-hidden">
      {/* Dimmed Overlay with Smooth Rounded SVG Cutout Mask */}
      <svg 
        className="absolute inset-0 w-full h-full pointer-events-auto cursor-pointer"
        onClick={handleEndTour}
      >
        <defs>
          <mask id="tour-mask">
            {/* White reveals overlay */}
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {/* Black cuts out spotlight */}
            {targetRect && (
              <rect
                x={spotX}
                y={spotY}
                width={spotW}
                height={spotH}
                rx="14"
                ry="14"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(15, 23, 42, 0.45)"
          mask="url(#tour-mask)"
        />
      </svg>
      
      {/* Highlight Ring around spotlight */}
      {targetRect && (
        <div 
          className="absolute border-2 border-white/90 rounded-[14px] pointer-events-none transition-all duration-300 ease-out shadow-[0_0_20px_rgba(255,255,255,0.6)]"
          style={{
            left: spotX,
            top: spotY,
            width: spotW,
            height: spotH,
          }}
        />
      )}

      {/* Tour Popover Modal */}
      {targetRect && (
        <div 
          className="absolute bg-white rounded-[24px] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.25)] p-6 w-[340px] max-w-[calc(100vw-32px)] max-h-[calc(100vh-32px)] overflow-y-auto pointer-events-auto transition-all duration-300 ease-out border border-slate-100/80 animate-in fade-in zoom-in-95 duration-200"
          style={{
            left: popoverLeft,
            top: popoverTop,
          }}
        >
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-lg font-extrabold text-slate-900 tracking-tight leading-snug">
              {currentStep.title}
            </h3>
            <button 
              onClick={handleEndTour}
              aria-label="Close tour"
              className="text-slate-400 hover:text-slate-700 transition-colors p-1.5 -mr-2 -mt-2 rounded-full hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <p className="text-[14px] text-slate-600 mb-4 leading-relaxed font-normal">
            {currentStep.desc}
          </p>
          
          <div className="text-xs font-bold text-[#1C64F2] mb-4 tracking-wide uppercase">
            Workspace tour · {stepIndex + 1} of {TOUR_STEPS.length}
          </div>
          
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 mb-5 text-[13px] text-slate-500 font-medium leading-relaxed">
            Use this view to decide what needs attention today.
          </div>
          
          <div className="flex items-center justify-between">
            <button 
              onClick={handleEndTour}
              className="text-sm font-semibold text-slate-400 hover:text-slate-700 transition-colors"
            >
              Skip tour
            </button>
            <div className="flex items-center gap-2">
              {stepIndex > 0 && (
                <button 
                  onClick={() => {
                    sessionStorage.setItem("solarx_tour_step", (stepIndex - 1).toString());
                    localStorage.setItem("solarx_tour_step", (stepIndex - 1).toString());
                    setStepIndex(stepIndex - 1);
                  }}
                  className="text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors px-2 py-1.5"
                >
                  Back
                </button>
              )}
              <Button 
                onClick={handleNext}
                className="bg-[#1C64F2] hover:bg-blue-700 text-white rounded-full px-5 py-2.5 h-auto text-sm font-semibold shadow-md shadow-blue-500/20 transition-all hover:-translate-y-0.5"
              >
                {stepIndex === TOUR_STEPS.length - 1 ? "Finish" : "Next"}
              </Button>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-slate-100 text-[11px] font-medium text-slate-400 text-center">
            You can restart this tour from the navigation menu anytime.
          </div>
        </div>
      )}
    </div>
  );
}
