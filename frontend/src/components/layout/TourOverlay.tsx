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
    // Check if tour is active on mount and interval
    const checkTourState = () => {
      Promise.resolve().then(() => {
        const active = (sessionStorage.getItem("solarx_tour_active") || localStorage.getItem("solarx_tour_active")) === "true";
        const step = parseInt(sessionStorage.getItem("solarx_tour_step") || localStorage.getItem("solarx_tour_step") || "0", 10);
        
        if (active !== isActive || step !== stepIndex) {
          setIsActive(active);
          setStepIndex(step);
        }
      });
    };

    checkTourState();
    const interval = setInterval(checkTourState, 200);
    return () => clearInterval(interval);
  }, [isActive, stepIndex]);

  useEffect(() => {
    if (!isActive) {
      Promise.resolve().then(() => setTargetRect(null));
      return;
    }

    const currentStep = TOUR_STEPS[stepIndex];
    if (!currentStep) {
      handleEndTour();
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
      Promise.resolve().then(() => {
        if (el) {
          setTargetRect(el.getBoundingClientRect());
        } else {
          setTargetRect(null);
        }
      });
    };

    // Small delay to allow DOM to render
    const timeout = setTimeout(findTarget, 300);
    
    // Also update on resize
    window.addEventListener("resize", findTarget);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("resize", findTarget);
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

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none overflow-hidden">
      {/* Dimmed Overlay with Cutout */}
      <div 
        className="absolute inset-0 bg-slate-900/40 pointer-events-auto transition-all duration-500 ease-in-out"
        style={{
          clipPath: targetRect 
            ? `polygon(
                0% 0%, 0% 100%, 100% 100%, 100% 0%, 0% 0%,
                ${targetRect.left - 8}px ${targetRect.top - 8}px,
                ${targetRect.right + 8}px ${targetRect.top - 8}px,
                ${targetRect.right + 8}px ${targetRect.bottom + 8}px,
                ${targetRect.left - 8}px ${targetRect.bottom + 8}px,
                ${targetRect.left - 8}px ${targetRect.top - 8}px
              )`
            : "none"
        }}
        onClick={handleEndTour}
      />
      
      {/* Highlight Ring */}
      {targetRect && (
        <div 
          className="absolute border-2 border-white/80 rounded-2xl pointer-events-none transition-all duration-500 ease-in-out shadow-[0_0_15px_rgba(255,255,255,0.4)]"
          style={{
            left: targetRect.left - 8,
            top: targetRect.top - 8,
            width: targetRect.width + 16,
            height: targetRect.height + 16,
          }}
        />
      )}

      {/* Tour Popover Modal */}
      {targetRect && (
        <div 
          className="absolute bg-white rounded-[28px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] p-7 w-[340px] pointer-events-auto transition-all duration-500 ease-in-out border border-slate-100"
          style={{
            left: targetRect.right + 24, // Place to the right of the sidebar
            top: Math.max(20, targetRect.top - 40), // Align roughly with the item
          }}
        >
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {currentStep.title}
            </h3>
            <button 
              onClick={handleEndTour}
              className="text-slate-400 hover:text-slate-700 transition-colors p-1.5 -mr-3 -mt-3 rounded-full hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <p className="text-[15px] text-slate-600 mb-5 leading-relaxed font-medium">
            {currentStep.desc}
          </p>
          
          <div className="text-sm font-bold text-[#1C64F2] mb-5 tracking-wide">
            Workspace tour · {stepIndex + 1} of {TOUR_STEPS.length}
          </div>
          
          <div className="bg-slate-50/80 border border-slate-100 rounded-2xl p-4 mb-8 text-[13.5px] text-slate-500 font-medium leading-relaxed">
            Use this view to decide what needs attention today.
          </div>
          
          <div className="flex items-center justify-between mb-2">
            <button 
              onClick={handleEndTour}
              className="text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors"
            >
              Skip tour
            </button>
            <div className="flex items-center gap-3">
              {stepIndex > 0 && (
                <button 
                  onClick={() => {
                    sessionStorage.setItem("solarx_tour_step", (stepIndex - 1).toString());
                    localStorage.setItem("solarx_tour_step", (stepIndex - 1).toString());
                    setStepIndex(stepIndex - 1);
                  }}
                  className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors mr-1"
                >
                  Back
                </button>
              )}
              <Button 
                onClick={handleNext}
                className="bg-[#1C64F2] hover:bg-blue-700 text-white rounded-full px-7 py-5 h-auto text-[15px] font-bold shadow-md shadow-blue-500/20 transition-all hover:-translate-y-0.5"
              >
                {stepIndex === TOUR_STEPS.length - 1 ? "Finish" : "Next"}
              </Button>
            </div>
          </div>
          
          <div className="mt-6 pt-5 border-t border-slate-100 text-[11px] font-medium text-slate-400 text-center">
            You can restart this tour from the navigation menu anytime.
          </div>
        </div>
      )}
    </div>
  );
}
