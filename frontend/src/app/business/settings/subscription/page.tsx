"use client";

import React, { useState, useSyncExternalStore, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Check, 
  ArrowLeft, 
  Zap, 
  Shield, 
  Sparkles, 
  Building2, 
  CreditCard, 
  X, 
  Loader2, 
  Download, 
  AlertTriangle, 
  FileText,
  Gift,
  CheckCircle2,
  Lock,
  Smartphone
} from "lucide-react";
import { Input } from "@/components/ui/input";

interface BusinessPlan {
  id: "trial-free" | "starter-999" | "enterprise-2999";
  name: string;
  tagline: string;
  price: string;
  numericPrice: number;
  period: string;
  subNotice: string;
  badge: string;
  badgeColor: "emerald" | "blue" | "indigo";
  features: string[];
  ctaText: string;
  isPopular?: boolean;
}

const BUSINESS_PLANS: BusinessPlan[] = [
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
    ctaText: "Currently Active Plan"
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

export default function SubscriptionPage() {
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const activeSubscription = useMemo(() => {
    if (!isMounted) return null;
    try {
      const stored = sessionStorage.getItem("solarx_active_subscription") || 
                     localStorage.getItem("solarx_active_subscription");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }, [isMounted]);

  const [checkoutPlan, setCheckoutPlan] = useState<BusinessPlan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "upi">("upi");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const [isDowngradeModalOpen, setIsDowngradeModalOpen] = useState(false);
  const [showInvoices, setShowInvoices] = useState(false);

  const activePlanId = activeSubscription?.planId || "trial-free";

  const handleOpenCheckout = (plan: BusinessPlan) => {
    if (plan.id === activePlanId) return;

    if (plan.id === "trial-free") {
      setIsDowngradeModalOpen(true);
      return;
    }

    setCheckoutPlan(plan);
    setPaymentSuccess(false);
  };

  const handleConfirmDowngrade = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const record = {
        planId: "trial-free",
        planName: "1st Month Free Pass",
        price: "₹0",
        cycle: "monthly",
        activatedAt: new Date().toISOString(),
        renewsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      };
      try {
        sessionStorage.setItem("solarx_active_subscription", JSON.stringify(record));
        localStorage.setItem("solarx_active_subscription", JSON.stringify(record));
      } catch {}
      window.dispatchEvent(new Event("storage"));

      setIsProcessing(false);
      setIsDowngradeModalOpen(false);
      setSuccessToast("Switched to 1st Month Free Pass");
      setTimeout(() => setSuccessToast(null), 4000);
    }, 800);
  };

  const handleProcessPayment = () => {
    if (!checkoutPlan) return;
    setIsProcessing(true);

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

      setIsProcessing(false);
      setPaymentSuccess(true);
      setSuccessToast(`Subscribed to ${checkoutPlan.name} successfully!`);
      window.dispatchEvent(new Event("storage"));
      setTimeout(() => {
        setCheckoutPlan(null);
        setSuccessToast(null);
      }, 2500);
    }, 1200);
  };

  const invoices = [
    { id: "INV-2026-11", date: "Nov 01, 2026", amount: activeSubscription?.price || "₹0", status: "Paid" },
    { id: "INV-2026-10", date: "Oct 01, 2026", amount: "₹0", status: "Paid" },
    { id: "INV-2026-09", date: "Sep 01, 2026", amount: "₹0", status: "Paid" },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      <div className="max-w-6xl mx-auto">
        <Link href="/business/settings">
          <button className="flex items-center gap-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white text-sm font-semibold mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Settings
          </button>
        </Link>
        
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 text-center"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-800/50 text-blue-700 dark:text-blue-400 text-xs font-bold mb-3 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Solar Operating Plans</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Manage Subscription
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-3 text-lg">
            Choose the perfect plan for your solar business operations.
          </p>

          {successToast && (
            <div className="mt-4 inline-flex items-center gap-2 p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold animate-in fade-in slide-in-from-top-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{successToast}</span>
            </div>
          )}
        </motion.div>

        {/* 3 Modernized Subscription Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {BUSINESS_PLANS.map((plan, index) => {
            const isActive = isMounted && (activePlanId === plan.id);

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * (index + 1) }}
                className={`bg-white dark:bg-slate-900 rounded-[32px] p-7 md:p-8 border-2 transition-all duration-300 flex flex-col justify-between relative ${
                  isActive
                    ? plan.id === "trial-free"
                      ? "border-emerald-500 shadow-xl shadow-emerald-500/10 ring-4 ring-emerald-500/10"
                      : plan.id === "starter-999"
                      ? "border-blue-600 shadow-xl shadow-blue-500/10 ring-4 ring-blue-500/10"
                      : "border-indigo-600 shadow-xl shadow-indigo-500/10 ring-4 ring-indigo-500/10"
                    : "border-slate-200/90 dark:border-slate-800 shadow-md shadow-slate-200/30 dark:shadow-none hover:shadow-xl hover:border-slate-300 dark:hover:border-slate-700"
                } ${plan.isPopular ? "scale-100 md:-translate-y-2 md:scale-105 z-20" : ""}`}
              >
                {/* Top Badge */}
                <div className="absolute top-6 right-6">
                  {isActive ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800 shadow-xs">
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Active Plan
                    </span>
                  ) : plan.badgeColor === "emerald" ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800 shadow-xs">
                      <Gift className="w-3.5 h-3.5 text-emerald-600" />
                      {plan.badge}
                    </span>
                  ) : plan.badgeColor === "blue" ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-800 shadow-xs">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      {plan.badge}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-3 py-1 rounded-full border border-indigo-200 dark:border-indigo-800 shadow-xs">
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
                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900"
                        : plan.id === "starter-999"
                        ? "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900"
                        : "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900"
                    }`}>
                      {plan.id === "trial-free" && <Zap className="w-6 h-6" />}
                      {plan.id === "starter-999" && <Building2 className="w-6 h-6" />}
                      {plan.id === "enterprise-2999" && <Shield className="w-6 h-6" />}
                    </div>
                    <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">{plan.name}</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 leading-relaxed">{plan.tagline}</p>
                  </div>

                  {/* Pricing */}
                  <div className="mb-6">
                    <p className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                      {plan.price}
                      <span className="text-sm text-slate-500 dark:text-slate-400 font-medium ml-1">{plan.period}</span>
                    </p>
                    <span className={`text-[11px] font-semibold block mt-1 ${
                      plan.id === "trial-free" ? "text-emerald-600 dark:text-emerald-400" : plan.id === "starter-999" ? "text-blue-600 dark:text-blue-400" : "text-slate-500 dark:text-slate-400"
                    }`}>
                      {plan.subNotice}
                    </span>
                  </div>

                  {/* Features list */}
                  <ul className="space-y-3.5 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check className={`w-4 h-4 shrink-0 mt-0.5 ${
                          plan.id === "trial-free" ? "text-emerald-600 dark:text-emerald-400" : plan.id === "starter-999" ? "text-blue-600 dark:text-blue-400" : "text-indigo-600 dark:text-indigo-400"
                        }`} />
                        <span className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-tight">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card Action Button */}
                {isActive ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-3.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs border border-slate-200 dark:border-slate-700 cursor-default"
                  >
                    Currently Active Plan
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenCheckout(plan)}
                    className={`w-full py-3.5 rounded-full font-bold text-xs transition-all hover:-translate-y-0.5 active:translate-y-0 ${
                      plan.id === "trial-free"
                        ? "border-2 border-emerald-500 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                        : plan.id === "starter-999"
                        ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/25"
                        : "border-2 border-slate-300 dark:border-slate-700 hover:border-slate-800 dark:hover:border-slate-500 text-slate-800 dark:text-slate-200 hover:text-black dark:hover:text-white"
                    }`}
                  >
                    {plan.ctaText}
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Invoices Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12 bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
        >
          <div className="p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center border border-slate-100 dark:border-slate-700">
                <CreditCard className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">Billing History & Invoices</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Download past invoices for your accounting team.</p>
              </div>
            </div>
            <button 
              onClick={() => setShowInvoices(!showInvoices)} 
              className="px-6 py-2.5 rounded-full border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:border-[#1C64F2] hover:text-[#1C64F2] transition-colors whitespace-nowrap"
            >
              {showInvoices ? 'Hide Invoices' : 'View Past Invoices'}
            </button>
          </div>

          <AnimatePresence>
            {showInvoices && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-t border-slate-100 dark:border-slate-800"
              >
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {invoices.map((inv) => (
                    <div key={inv.id} className="p-6 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                          <FileText className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white text-sm">{inv.id}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{inv.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="font-bold text-slate-900 dark:text-white text-sm">{inv.amount}</p>
                          <p className="text-xs text-emerald-500 font-semibold">{inv.status}</p>
                        </div>
                        <button className="text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 p-2 rounded-lg transition-colors">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {/* Checkout Modal */}
        {checkoutPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => !isProcessing && setCheckoutPlan(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-[28px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 z-10"
            >
              {paymentSuccess ? (
                <div className="p-8 text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white">Plan Upgraded!</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Your account has been switched to <strong className="text-slate-900 dark:text-white">{checkoutPlan.name}</strong>. Enjoy full access to all accessories, projects, and features.
                  </p>
                </div>
              ) : (
                <div className="p-6 md:p-8 space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-[10px] font-bold tracking-wider text-blue-600 dark:text-blue-400 uppercase">Checkout</span>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white">{checkoutPlan.name}</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-slate-900 dark:text-white">{checkoutPlan.price}</span>
                      <span className="text-xs text-slate-400 block">{checkoutPlan.period}</span>
                    </div>
                  </div>

                  {/* Payment Mode Selector */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("upi")}
                      className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-xs font-bold transition-all ${
                        paymentMethod === "upi"
                          ? "border-blue-600 bg-blue-50/60 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 shadow-xs"
                          : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <Smartphone className="w-4 h-4" />
                      UPI (GPay / PhonePe)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("card")}
                      className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-xs font-bold transition-all ${
                        paymentMethod === "card"
                          ? "border-blue-600 bg-blue-50/60 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 shadow-xs"
                          : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      Credit / Debit Card
                    </button>
                  </div>

                  {/* Method details */}
                  {paymentMethod === "upi" ? (
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Enter UPI ID / VPA</label>
                      <Input
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="username@okhdfcbank"
                        className="rounded-xl h-11 text-xs"
                      />
                      <p className="text-[10px] text-slate-400">Accepts Google Pay, PhonePe, Paytm & BHIM UPI</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Card Number</label>
                        <Input
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4111 •••• •••• 4242"
                          maxLength={19}
                          className="rounded-xl h-11 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Expiry Date</label>
                          <Input
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM/YY"
                            maxLength={5}
                            className="rounded-xl h-11 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">CVV</label>
                          <Input
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="•••"
                            maxLength={4}
                            type="password"
                            className="rounded-xl h-11 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-2xl flex items-center gap-3 border border-slate-100 dark:border-slate-800">
                    <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      256-bit encrypted checkout. Instant activation on confirmation.
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => setCheckoutPlan(null)}
                      className="flex-1 py-3 rounded-full text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={handleProcessPayment}
                      className="flex-[2] py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 transition-all"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        `Pay ${checkoutPlan.price} & Activate`
                      )}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* Downgrade Modal */}
        {isDowngradeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => !isProcessing && setIsDowngradeModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-[24px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 z-10"
            >
              <div className="p-6 text-center space-y-4">
                <div className="w-16 h-16 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-500 rounded-full flex items-center justify-center mx-auto mb-2">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Switch to 1st Month Free Pass</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  Switching to the 1st Month Free Pass retains full access to 3D Roof Site Designer and up to 100 active projects.
                </p>
              </div>
              <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                <button 
                  type="button" 
                  disabled={isProcessing}
                  onClick={() => setIsDowngradeModalOpen(false)} 
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  disabled={isProcessing} 
                  type="button"
                  onClick={handleConfirmDowngrade}
                  className="flex items-center justify-center min-w-[140px] gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-sm font-bold shadow-lg shadow-blue-500/25 transition-all"
                >
                  {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Switch'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
