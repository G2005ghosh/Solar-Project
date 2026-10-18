"use client";

import React, { useState, useEffect, useSyncExternalStore, useMemo } from "react";
import { usePathname } from "next/navigation";
import { 
  Zap, 
  Building2, 
  Shield, 
  Check, 
  Sparkles, 
  ArrowRight, 
  Lock, 
  CreditCard, 
  Loader2, 
  CheckCircle2, 
  X,
  Gift
} from "lucide-react";

export interface PlanDetails {
  id: "trial-free" | "starter-999" | "enterprise-2999";
  name: string;
  tagline: string;
  price: string;
  priceNum: number;
  period: string;
  badge?: string;
  features: string[];
  recommended?: boolean;
}

export const SUBSCRIPTION_PLANS: PlanDetails[] = [
  {
    id: "trial-free",
    name: "1st Month Free Pass",
    tagline: "First month 100% free access to all accessories & tools.",
    price: "₹0",
    priceNum: 0,
    period: "for 30 days",
    badge: "Free Trial",
    features: [
      "Full access to all Solar Accessories",
      "Unlimited Solar BOM & Catalog browsing",
      "Interactive 3D Roof Site Designer",
      "100 Active Projects & Quotations",
      "Standard Customer Support"
    ]
  },
  {
    id: "starter-999",
    name: "Growth Pro",
    tagline: "After 1st month, keep full uninterrupted access for just ₹999.",
    price: "₹999",
    priceNum: 999,
    period: "/mo",
    recommended: true,
    badge: "Most Popular",
    features: [
      "All Accessories & Inverter Telemetry",
      "Unlimited Projects & Quotations",
      "DISCOM Net Metering Filing Assistant",
      "5 Team Member Seats included",
      "Priority WhatsApp & Ticket Support",
      "Automated Solar Savings Analysis"
    ]
  },
  {
    id: "enterprise-2999",
    name: "Enterprise EPC",
    tagline: "From 3rd month onward or scale EPCs needing custom rollout.",
    price: "₹2,499",
    priceNum: 2499,
    period: "/mo",
    badge: "Scaling Tier",
    features: [
      "Everything in Growth Pro + Custom Integrations",
      "Unlimited Team Seats & Field Crew GPS",
      "Advanced Multi-Building Shadow Analysis",
      "Dedicated Solar Account Executive",
      "White-labeled Quotation PDFs",
      "Strict 99.9% Cloud Uptime SLA"
    ]
  }
];

const QUOTA_LIMIT = 3; // Allow user to view 3 pages before paywall triggers

export default function SubscriptionPaywallModal() {
  const pathname = usePathname();

  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  // Read subscription state from localStorage/sessionStorage
  const storedPlanJson = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return (
          sessionStorage.getItem("solarx_active_subscription") ||
          localStorage.getItem("solarx_active_subscription")
        );
      } catch {
        return null;
      }
    },
    () => null
  );

  const activePlan = useMemo(() => {
    if (!storedPlanJson) return null;
    try {
      return JSON.parse(storedPlanJson) as {
        planId: string;
        planName: string;
        price?: string;
        activatedAt: string;
      };
    } catch {
      return null;
    }
  }, [storedPlanJson]);

  // Track and synchronize page visit count
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const storedVisits = Number(sessionStorage.getItem("solarx_page_visits") || "0");
      const nextCount = storedVisits + 1;
      sessionStorage.setItem("solarx_page_visits", String(nextCount));
      window.dispatchEvent(new Event("storage"));
    } catch {}
  }, [pathname]);

  const visitedCount = useSyncExternalStore(
    (callback) => {
      window.addEventListener("storage", callback);
      return () => window.removeEventListener("storage", callback);
    },
    () => {
      try {
        return Number(sessionStorage.getItem("solarx_page_visits") || "0");
      } catch {
        return 0;
      }
    },
    () => 0
  );

  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  // Do not show modal if user is already on an active plan OR hasn't exceeded the 3-page free quota
  const isQuotaExceeded = visitedCount > QUOTA_LIMIT;
  const isVisible = isMounted && !activePlan && isQuotaExceeded;

  if (!isVisible) {
    return null;
  }

  const handleActivatePlan = (plan: PlanDetails) => {
    setIsProcessing(true);
    setTimeout(() => {
      const subscriptionRecord = {
        planId: plan.id,
        planName: plan.name,
        price: plan.price,
        cycle: "monthly",
        activatedAt: new Date().toISOString(),
        renewsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      };

      try {
        sessionStorage.setItem("solarx_active_subscription", JSON.stringify(subscriptionRecord));
        localStorage.setItem("solarx_active_subscription", JSON.stringify(subscriptionRecord));
      } catch {}

      setIsProcessing(false);
      setPaymentSuccess(true);
      setTimeout(() => {
        window.dispatchEvent(new Event("storage"));
      }, 1000);
    }, 1200);
  };

  const handleSendEnterpriseContact = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      const subscriptionRecord = {
        planId: "enterprise-2999",
        planName: "Enterprise EPC (Activated)",
        price: "₹2,499",
        cycle: "monthly",
        activatedAt: new Date().toISOString(),
        renewsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      };

      try {
        sessionStorage.setItem("solarx_active_subscription", JSON.stringify(subscriptionRecord));
        localStorage.setItem("solarx_active_subscription", JSON.stringify(subscriptionRecord));
      } catch {}

      setIsProcessing(false);
      setPaymentSuccess(true);
      setTimeout(() => {
        window.dispatchEvent(new Event("storage"));
      }, 1000);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-md overflow-y-auto animate-in fade-in duration-300">
      <div className="relative w-full max-w-5xl my-auto bg-white border border-slate-200/90 rounded-[36px] shadow-[0_20px_70px_rgba(0,0,0,0.15)] p-6 sm:p-10 text-slate-900 overflow-hidden">
        {/* Soft Ambient Light Gradient */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-blue-100/60 via-indigo-50/40 to-transparent blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-amber-50/50 via-emerald-50/30 to-transparent blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="relative z-10 text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold mb-3 shadow-xs">
            <Lock className="w-3.5 h-3.5 text-blue-600" />
            <span>Free Page Quota Used ({visitedCount - 1}/{QUOTA_LIMIT} pages viewed)</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Manage Subscription
          </h2>
          <p className="text-slate-500 text-sm sm:text-base mt-2">
            You&apos;ve enjoyed your preview! Choose a plan below to keep uninterrupted access to all solar accessories, quotes, 3D site designer, and portal features.
          </p>
        </div>

        {/* Success Screen */}
        {paymentSuccess ? (
          <div className="relative z-10 py-16 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-slate-900">Plan Successfully Activated!</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Your quota has been unlocked. Welcome to SolarX! Returning you back to your workspace...
            </p>
          </div>
        ) : showContactForm ? (
          /* Enterprise Custom Contact Form */
          <div className="relative z-10 max-w-md mx-auto bg-slate-50 p-6 sm:p-8 rounded-3xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <h4 className="font-extrabold text-slate-900 text-lg">Enterprise EPC Enrollment</h4>
                <p className="text-xs text-slate-500">Fast-track activation for growing businesses</p>
              </div>
              <button
                type="button"
                onClick={() => setShowContactForm(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSendEnterpriseContact} className="mt-5 space-y-4 text-left">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Company / Work Email</label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="rahul@solarinstallers.in"
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full mt-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Activating Enterprise...</span>
                  </>
                ) : (
                  <>
                    <span>Activate Enterprise Plan (₹2,499/mo)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* Light Theme 3-Card Grid */
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Card 1: 1st Month Free Pass */}
            <div className="bg-slate-50/70 hover:bg-white rounded-[32px] p-7 border-2 border-slate-200/90 hover:border-emerald-500/60 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group relative">
              <div className="absolute top-5 right-5">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-full border border-emerald-300/60">
                  <Gift className="w-3.5 h-3.5 text-emerald-600" />
                  1st Month Free
                </span>
              </div>

              <div>
                <div className="mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100/70 flex items-center justify-center text-emerald-700 mb-4 group-hover:scale-105 transition-transform shadow-xs">
                    <Zap className="w-6 h-6 text-emerald-600" />
                  </div>
                  <h4 className="text-xl font-extrabold text-slate-900">{SUBSCRIPTION_PLANS[0].name}</h4>
                  <p className="text-slate-500 text-xs mt-1 leading-relaxed">{SUBSCRIPTION_PLANS[0].tagline}</p>
                </div>

                <div className="mb-6">
                  <p className="text-4xl font-black text-slate-900 tracking-tight">
                    ₹0
                    <span className="text-sm text-slate-500 font-medium ml-1">/ 1st month free</span>
                  </p>
                  <span className="text-[11px] font-semibold text-emerald-600 block mt-1">
                    Free access to all accessories &amp; design tools
                  </span>
                </div>

                <ul className="space-y-3 mb-8">
                  {SUBSCRIPTION_PLANS[0].features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3 text-emerald-600" />
                      </div>
                      <span className="text-xs text-slate-700 font-medium leading-tight">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isProcessing}
                onClick={() => handleActivatePlan(SUBSCRIPTION_PLANS[0])}
                className="w-full py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-1.5"
              >
                <span>Claim 1st Month Free Pass</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Card 2: Growth Pro - 999 Subscription (Highlighted / Most Popular) */}
            <div className="bg-white rounded-[32px] p-7 border-2 border-blue-600 shadow-xl shadow-blue-500/10 relative flex flex-col justify-between scale-100 md:-translate-y-2 md:scale-105 z-20">
              <div className="absolute top-5 right-5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 border border-blue-300 text-blue-700 text-[11px] font-bold shadow-xs">
                  <Sparkles className="w-3 h-3 text-blue-600" />
                  <span>After 1st Month</span>
                </div>
              </div>

              <div>
                <div className="mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-700 mb-4 shadow-xs">
                    <Building2 className="w-6 h-6 text-blue-600" />
                  </div>
                  <h4 className="text-xl font-extrabold text-slate-900">{SUBSCRIPTION_PLANS[1].name}</h4>
                  <p className="text-slate-600 text-xs mt-1 leading-relaxed">{SUBSCRIPTION_PLANS[1].tagline}</p>
                </div>

                <div className="mb-6">
                  <p className="text-4xl font-black text-slate-900 tracking-tight">
                    ₹999<span className="text-sm text-slate-500 font-medium">/mo</span>
                  </p>
                  <span className="text-[11px] font-bold text-blue-600 block mt-1">
                    Complete access to accessories, CRM &amp; site designer
                  </span>
                </div>

                <ul className="space-y-3 mb-8">
                  {SUBSCRIPTION_PLANS[1].features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3 text-blue-600" />
                      </div>
                      <span className="text-xs text-slate-800 font-semibold leading-tight">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isProcessing}
                onClick={() => handleActivatePlan(SUBSCRIPTION_PLANS[1])}
                className="w-full py-3.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Activating Subscription...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>Subscribe at ₹999/mo</span>
                  </>
                )}
              </button>
            </div>

            {/* Card 3: Enterprise EPC - ₹2,499 Subscription */}
            <div className="bg-slate-50/70 hover:bg-white rounded-[32px] p-7 border-2 border-slate-200/90 hover:border-indigo-400 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group relative">
              <div className="absolute top-5 right-5">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200">
                  <Shield className="w-3 h-3 text-indigo-600" />
                  3rd Month &amp; Beyond
                </span>
              </div>

              <div>
                <div className="mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100/70 flex items-center justify-center text-indigo-700 mb-4 group-hover:scale-105 transition-transform shadow-xs">
                    <Shield className="w-6 h-6 text-indigo-600" />
                  </div>
                  <h4 className="text-xl font-extrabold text-slate-900">{SUBSCRIPTION_PLANS[2].name}</h4>
                  <p className="text-slate-500 text-xs mt-1 leading-relaxed">{SUBSCRIPTION_PLANS[2].tagline}</p>
                </div>

                <div className="mb-6">
                  <p className="text-4xl font-black text-slate-900 tracking-tight">
                    ₹2,499<span className="text-sm text-slate-500 font-medium">/mo</span>
                  </p>
                  <span className="text-[11px] font-semibold text-slate-500 block mt-1">
                    Advanced EPC fleet, telemetry &amp; team management
                  </span>
                </div>

                <ul className="space-y-3 mb-8">
                  {SUBSCRIPTION_PLANS[2].features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3 text-indigo-600" />
                      </div>
                      <span className="text-xs text-slate-700 font-medium leading-tight">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isProcessing}
                onClick={() => handleActivatePlan(SUBSCRIPTION_PLANS[2])}
                className="w-full py-3.5 rounded-full border-2 border-slate-300 hover:border-slate-800 text-slate-800 hover:text-black font-bold text-xs transition-all shadow-xs"
              >
                Choose Enterprise Tier
              </button>
            </div>
          </div>
        )}

        {/* Footer Guarantee */}
        <div className="relative z-10 mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-600" />
            <span>256-bit SSL encrypted &bull; 100% transparent pricing &bull; Cancel or switch anytime</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span>Need enterprise onboarding? support@solarx.in</span>
          </div>
        </div>
      </div>
    </div>
  );
}
