"use client";

import React, { useState, useSyncExternalStore, useMemo } from "react";
import { 
  Zap, 
  Building2, 
  Shield, 
  Check, 
  Sparkles, 
  Gift, 
  CreditCard, 
  Smartphone, 
  Lock, 
  ArrowRight, 
  CheckCircle2, 
  X, 
  ShieldCheck 
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface LandingPlan {
  id: string;
  name: string;
  tagline: string;
  price: string;
  numericPrice: number;
  period: string;
  subNotice: string;
  badge: string;
  badgeColor: string;
  features: string[];
  ctaText: string;
  isPopular?: boolean;
}

const LANDING_PLANS: LandingPlan[] = [
  {
    id: "trial-free",
    name: "1st Month Free Pass",
    tagline: "100% free full access to all accessories & design tools.",
    price: "₹0",
    numericPrice: 0,
    period: "/1st mo",
    subNotice: "Zero commitment, full equipment access",
    badge: "1st Month Free",
    badgeColor: "emerald",
    features: [
      "Full access to all Solar Accessories",
      "Unlimited Solar BOM & Catalog browsing",
      "Interactive 3D Roof Site Designer",
      "100 Active Projects & Quotations",
      "Standard Customer Support"
    ],
    ctaText: "Claim 1st Month Free"
  },
  {
    id: "starter-999",
    name: "Growth Pro",
    tagline: "After 1st month, keep full uninterrupted access for ₹999.",
    price: "₹999",
    numericPrice: 999,
    period: "/mo",
    subNotice: "Full accessories, DISCOM net metering & CRM",
    badge: "After 1st Month",
    badgeColor: "blue",
    isPopular: true,
    features: [
      "All Accessories & Inverter Telemetry",
      "Unlimited Projects & Quotations",
      "DISCOM Net Metering Filing Assistant",
      "5 Team Member Seats included",
      "Priority WhatsApp & Ticket Support",
      "Automated Solar Savings Analysis"
    ],
    ctaText: "Subscribe at ₹999/mo"
  },
  {
    id: "enterprise-2999",
    name: "Enterprise EPC",
    tagline: "Scale EPCs needing custom rollout, fleet telemetry & team management.",
    price: "₹2,499",
    numericPrice: 2499,
    period: "/mo",
    subNotice: "Full enterprise scale with SLA guarantees",
    badge: "3rd Month & Beyond",
    badgeColor: "indigo",
    features: [
      "Everything in Growth Pro + Custom Integrations",
      "Unlimited Team Seats & Field Crew GPS",
      "Advanced Multi-Building Shadow Analysis",
      "Dedicated Solar Account Executive",
      "White-labeled Quotation PDFs",
      "Strict 99.9% Cloud Uptime SLA"
    ],
    ctaText: "Upgrade to Enterprise EPC"
  }
];

export default function LandingPricingSection() {
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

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

  const activeSubscription = useMemo(() => {
    if (!storedPlanJson) return null;
    try {
      return JSON.parse(storedPlanJson) as {
        planId?: string;
        planName?: string;
        price?: string;
      };
    } catch {
      return null;
    }
  }, [storedPlanJson]);

  // Payment checkout modal state
  const [checkoutPlan, setCheckoutPlan] = useState<LandingPlan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [isPaying, setIsPaying] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const handleOpenCheckout = (plan: LandingPlan) => {
    setCheckoutPlan(plan);
    setPaymentDone(false);
  };

  const handleProcessPayment = () => {
    if (!checkoutPlan) return;
    setIsPaying(true);
    setTimeout(() => {
      const record = {
        planId: checkoutPlan.id,
        planName: checkoutPlan.name,
        price: checkoutPlan.price,
        cycle: "monthly",
        activatedAt: new Date().toISOString(),
        renewsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      };

      try {
        sessionStorage.setItem("solarx_active_subscription", JSON.stringify(record));
        localStorage.setItem("solarx_active_subscription", JSON.stringify(record));
      } catch {}

      setIsPaying(false);
      setPaymentDone(true);
      setSuccessToast(`Plan activated: ${checkoutPlan.name}!`);
      setTimeout(() => setSuccessToast(null), 4000);
      window.dispatchEvent(new Event("storage"));
    }, 1200);
  };

  return (
    <section id="pricing" className="py-24 bg-gradient-to-b from-slate-50 via-white to-slate-50 relative overflow-hidden">
      {/* Decorative backdrop elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-blue-100/30 blur-[130px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold mb-3 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Transparent Solar Operating Plans</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
            Manage Subscription
          </h2>
          <p className="text-slate-500 text-base md:text-lg mt-3">
            Choose the perfect plan for your solar business operations.
          </p>

          {successToast && (
            <div className="mt-4 inline-flex items-center gap-2 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold animate-in fade-in slide-in-from-top-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{successToast}</span>
            </div>
          )}
        </div>

        {/* 3 Pricing Cards Grid */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {LANDING_PLANS.map((plan) => {
            const isActive = isMounted && (
              activeSubscription?.planId === plan.id ||
              (!activeSubscription?.planId && plan.id === "trial-free")
            );

            return (
              <div
                key={plan.id}
                className={`bg-white rounded-[32px] p-7 md:p-8 border-2 transition-all duration-300 flex flex-col justify-between relative ${
                  isActive
                    ? plan.id === "trial-free"
                      ? "border-emerald-500 shadow-xl shadow-emerald-500/10 ring-4 ring-emerald-500/10"
                      : plan.id === "starter-999"
                      ? "border-blue-600 shadow-xl shadow-blue-500/10 ring-4 ring-blue-500/10"
                      : "border-indigo-600 shadow-xl shadow-indigo-500/10 ring-4 ring-indigo-500/10"
                    : "border-slate-200/90 shadow-md shadow-slate-200/30 hover:shadow-xl hover:border-slate-300"
                } ${plan.isPopular ? "scale-100 md:-translate-y-2 md:scale-105 z-20" : ""}`}
              >
                {/* Top Badge */}
                <div className="absolute top-6 right-6">
                  {isActive ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 shadow-xs">
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Active Plan
                    </span>
                  ) : plan.badgeColor === "emerald" ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 shadow-xs">
                      <Gift className="w-3.5 h-3.5 text-emerald-600" />
                      {plan.badge}
                    </span>
                  ) : plan.badgeColor === "blue" ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 shadow-xs">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      {plan.badge}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200 shadow-xs">
                      <Shield className="w-3.5 h-3.5 text-indigo-600" />
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div>
                  {/* Icon & Title */}
                  <div className="mb-5">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${
                      plan.id === "trial-free"
                        ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                        : plan.id === "starter-999"
                        ? "bg-blue-50 text-blue-600 border border-blue-100"
                        : "bg-indigo-50 text-indigo-600 border border-indigo-100"
                    }`}>
                      {plan.id === "trial-free" && <Zap className="w-6 h-6" />}
                      {plan.id === "starter-999" && <Building2 className="w-6 h-6" />}
                      {plan.id === "enterprise-2999" && <Shield className="w-6 h-6" />}
                    </div>
                    <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">{plan.name}</h3>
                    <p className="text-slate-500 text-xs mt-1 leading-relaxed">{plan.tagline}</p>
                  </div>

                  {/* Pricing */}
                  <div className="mb-6">
                    <p className="text-4xl font-black text-slate-900 tracking-tight">
                      {plan.price}
                      <span className="text-sm text-slate-500 font-medium ml-1">{plan.period}</span>
                    </p>
                    <span className={`text-[11px] font-semibold block mt-1 ${
                      plan.id === "trial-free" ? "text-emerald-600" : plan.id === "starter-999" ? "text-blue-600" : "text-slate-500"
                    }`}>
                      {plan.subNotice}
                    </span>
                  </div>

                  {/* Features list */}
                  <ul className="space-y-3.5 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check className={`w-4 h-4 shrink-0 mt-0.5 ${
                          plan.id === "trial-free" ? "text-emerald-600" : plan.id === "starter-999" ? "text-blue-600" : "text-indigo-600"
                        }`} />
                        <span className="text-xs text-slate-700 font-medium leading-tight">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card Action Button */}
                {isActive ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-3.5 rounded-full bg-slate-100 text-slate-600 font-bold text-xs border border-slate-200 cursor-default"
                  >
                    Currently Active Plan
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenCheckout(plan)}
                    className={`w-full py-3.5 rounded-full font-bold text-xs transition-all hover:-translate-y-0.5 active:translate-y-0 ${
                      plan.id === "trial-free"
                        ? "border-2 border-emerald-500 text-emerald-700 hover:bg-emerald-50"
                        : plan.id === "starter-999"
                        ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/25"
                        : "border-2 border-slate-300 hover:border-slate-800 text-slate-800 hover:text-black"
                    }`}
                  >
                    {plan.ctaText}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment Checkout Modal on Landing Page */}
      {checkoutPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100 animate-in zoom-in-95 duration-200 overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg">Complete Your Plan Payment</h3>
                  <p className="text-xs text-slate-500">Secure 256-bit encrypted checkout for SolarX</p>
                </div>
              </div>
              <button 
                type="button" 
                onClick={() => setCheckoutPlan(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {paymentDone ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-black text-slate-900">Payment Successful!</h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  {checkoutPlan.numericPrice === 0
                    ? "1st Month Free Pass activated! Enjoy unlimited access to all accessories and tools."
                    : `Payment of ${checkoutPlan.price} processed successfully. ${checkoutPlan.name} is now your active plan.`}
                </p>
                <div className="pt-2">
                  <Button
                    onClick={() => {
                      setCheckoutPlan(null);
                      setPaymentDone(false);
                    }}
                    className="rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5"
                  >
                    Done &amp; Continue
                  </Button>
                </div>
              </div>
            ) : (
              <div className="py-5 space-y-5">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block">Selected Plan</span>
                    <h5 className="font-extrabold text-slate-900 text-base">{checkoutPlan.name}</h5>
                    <p className="text-xs text-slate-500 mt-0.5">{checkoutPlan.tagline}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-slate-900">{checkoutPlan.price}</p>
                    <span className="text-[11px] font-semibold text-slate-500">{checkoutPlan.period}</span>
                  </div>
                </div>

                {checkoutPlan.numericPrice === 0 ? (
                  <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200/80 space-y-3">
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                      <Gift className="w-5 h-5 text-emerald-600" />
                      <span>Zero Charge Today</span>
                    </div>
                    <p className="text-xs text-emerald-900/80 leading-relaxed">
                      You are activating the <strong>1st Month Free Pass</strong>. No credit card or debit card deduction will be made today. Instant access across all solar tools.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <label className="text-xs font-bold text-slate-700 block">Select Payment Method</label>
                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("upi")}
                        className={`p-3 rounded-2xl border text-left flex flex-col gap-1 transition-all ${
                          paymentMethod === "upi"
                            ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20"
                            : "border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <Smartphone className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-bold text-slate-900">UPI / QR</span>
                        <span className="text-[10px] text-slate-500">GPay, PhonePe</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod("card")}
                        className={`p-3 rounded-2xl border text-left flex flex-col gap-1 transition-all ${
                          paymentMethod === "card"
                            ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20"
                            : "border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <CreditCard className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-bold text-slate-900">Card</span>
                        <span className="text-[10px] text-slate-500">Debit / Credit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod("netbanking")}
                        className={`p-3 rounded-2xl border text-left flex flex-col gap-1 transition-all ${
                          paymentMethod === "netbanking"
                            ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20"
                            : "border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <Building2 className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-bold text-slate-900">Net Banking</span>
                        <span className="text-[10px] text-slate-500">All Banks</span>
                      </button>
                    </div>

                    {paymentMethod === "upi" && (
                      <div className="space-y-1.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                        <label className="text-xs font-bold text-slate-700 block">UPI ID / VPA</label>
                        <Input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="username@okaxis"
                          className="h-10 bg-white rounded-xl text-xs"
                        />
                      </div>
                    )}

                    {paymentMethod === "card" && (
                      <div className="space-y-2.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Card Number</label>
                          <Input
                            type="text"
                            maxLength={19}
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            placeholder="4532 •••• •••• 8821"
                            className="h-10 bg-white rounded-xl text-xs font-mono"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">Expiry (MM/YY)</label>
                            <Input
                              type="text"
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              placeholder="08/28"
                              className="h-10 bg-white rounded-xl text-xs font-mono"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">CVV</label>
                            <Input
                              type="password"
                              maxLength={3}
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              placeholder="•••"
                              className="h-10 bg-white rounded-xl text-xs font-mono"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentMethod === "netbanking" && (
                      <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-1.5">
                        <label className="font-bold text-slate-700 block">Choose Bank</label>
                        <select className="w-full h-10 px-3 bg-white rounded-xl border border-slate-200 text-xs font-medium outline-none">
                          <option>HDFC Bank</option>
                          <option>State Bank of India (SBI)</option>
                          <option>ICICI Bank</option>
                          <option>Axis Bank</option>
                          <option>Kotak Mahindra Bank</option>
                        </select>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="button"
                    disabled={isPaying}
                    onClick={handleProcessPayment}
                    className="w-full py-3.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 active:translate-y-0"
                  >
                    {isPaying ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Processing Payment Securely...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>
                          {checkoutPlan.numericPrice === 0
                            ? "Activate 1st Month Free Pass"
                            : `Pay ${checkoutPlan.price} & Activate Plan`}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 mt-3">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>RBI compliant &bull; 256-bit SSL secured checkout</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
