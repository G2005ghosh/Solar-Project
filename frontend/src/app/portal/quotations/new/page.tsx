"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Sun, DollarSign, FileText, ArrowLeft, ArrowRight, Search, MapPin, Mail, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

// ─── Step definitions ────────────────────────────────────────────────────────
const STEPS = [
  { id: 1, label: "Customer Details",   icon: User },
  { id: 2, label: "System Design",      icon: Sun },
  { id: 3, label: "Financials",         icon: DollarSign },
  { id: 4, label: "Review & Generate",  icon: FileText },
];

// ─── Types ───────────────────────────────────────────────────────────────────
interface FormData {
  // Step 1
  searchLead: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  // Step 2
  systemSize: string;
  panelType: string;
  inverterType: string;
  roofType: string;
  panelCount: string;
  // Step 3
  grossPrice: string;
  subsidy: string;
  paymentTerms: string;
  advancePercent: string;
}

const INITIAL: FormData = {
  searchLead: "", fullName: "", email: "", phone: "", address: "",
  systemSize: "", panelType: "Mono PERC", inverterType: "Hybrid", roofType: "RCC Flat", panelCount: "",
  grossPrice: "", subsidy: "", paymentTerms: "50-30-20", advancePercent: "50",
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
const netPayable = (f: FormData) => {
  const gross = parseFloat(f.grossPrice.replace(/,/g, "")) || 0;
  const sub   = parseFloat(f.subsidy.replace(/,/g, ""))  || 0;
  return (gross - sub).toLocaleString("en-IN");
};

const formatINR = (v: string) =>
  v ? "₹" + parseFloat(v.replace(/,/g, "")).toLocaleString("en-IN") : "—";

// ─── Input Component ─────────────────────────────────────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      {children}
    </div>
  );
}
const inputCls = "w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white placeholder:text-slate-400";
const selectCls = inputCls + " cursor-pointer";

// ─── Page ────────────────────────────────────────────────────────────────────
export default function NewQuotationPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(INITIAL);
  const [generated, setGenerated] = useState(false);

  const set = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  const canContinue = () => {
    if (step === 1) return form.fullName && form.email && form.address;
    if (step === 2) return form.systemSize && form.panelCount;
    if (step === 3) return form.grossPrice;
    return true;
  };

  const handleGenerate = () => {
    const qid = "QTN-" + new Date().getFullYear() + "-" + Math.floor(Math.random() * 900 + 100);
    const saved = JSON.parse(sessionStorage.getItem("apnasolar_quotations") || "[]");

    const validDate = new Date();
    validDate.setDate(validDate.getDate() + 14);

    const newQuote = {
      id: qid,
      project: `${form.fullName ? form.fullName + "'s " : ""}Solar System (${form.systemSize || "5"} kW)`,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      validUntil: validDate.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      totalAmount: formatINR(form.grossPrice),
      subsidyDeduction: form.subsidy && form.subsidy !== "0" ? `- ${formatINR(form.subsidy)}` : "₹0",
      netPayable: "₹" + netPayable(form),
      bomSummary: `${form.panelCount || "10"}x ${form.panelType} Panels, 1x ${form.inverterType} Inverter, Elevated Mounting Kit (${form.roofType}), AC/DC Distribution Box, Earthing Kit`,
      warranty: "Includes 25-Year Performance Warranty & DISCOM Net-Metering",
      ...form,
    };

    saved.unshift(newQuote);
    sessionStorage.setItem("apnasolar_quotations", JSON.stringify(saved));
    setGenerated(true);
    setTimeout(() => router.push("/portal/quotations"), 1500);
  };

  return (
    <div className="max-w-3xl mx-auto pb-24 space-y-8">
      {/* Back link */}
      <Link href="/portal/quotations" className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Quotations
      </Link>

      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-blue-600">Create New Proposal</h1>
        <p className="text-slate-500 mt-1">Generate a highly accurate, customized quotation for your client.</p>
      </div>

      {/* Stepper */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const done   = step > s.id;
            const active = step === s.id;
            return (
              <div key={s.id} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                    done   ? "bg-blue-600 border-blue-600 text-white" :
                    active ? "bg-blue-600 border-blue-600 text-white" :
                             "bg-white border-slate-200 text-slate-400"
                  }`}>
                    {done ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider whitespace-nowrap ${active ? "text-blue-600" : done ? "text-slate-700" : "text-slate-400"}`}>
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 mb-5 ${step > s.id ? "bg-blue-600" : "bg-slate-200"}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-8">

          {/* ── STEP 1: Customer Details ── */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Customer Information</h2>
                <p className="text-slate-500 text-sm mt-1">Enter the prospect&apos;s details or select from CRM leads.</p>
              </div>

              <Field label="Search Existing Lead (Optional)">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input className={inputCls + " pl-10"} placeholder="Start typing a name..." value={form.searchLead} onChange={set("searchLead")} />
                </div>
              </Field>

              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Full Name">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input className={inputCls + " pl-10"} placeholder="e.g. John Doe" value={form.fullName} onChange={set("fullName")} />
                  </div>
                </Field>
                <Field label="Email Address">
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input className={inputCls + " pl-10"} type="email" placeholder="e.g. john@example.com" value={form.email} onChange={set("email")} />
                  </div>
                </Field>
              </div>

              <Field label="Phone Number">
                <input className={inputCls} placeholder="e.g. +91 98765 43210" value={form.phone} onChange={set("phone")} />
              </Field>

              <Field label="Installation Address">
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input className={inputCls + " pl-10"} placeholder="Full street address..." value={form.address} onChange={set("address")} />
                </div>
              </Field>
            </div>
          )}

          {/* ── STEP 2: System Design ── */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">System Design</h2>
                <p className="text-slate-500 text-sm mt-1">Configure the solar system specifications for this proposal.</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="System Size (kWp)">
                  <input className={inputCls} type="number" placeholder="e.g. 6.5" value={form.systemSize} onChange={set("systemSize")} />
                </Field>
                <Field label="Number of Panels">
                  <input className={inputCls} type="number" placeholder="e.g. 13" value={form.panelCount} onChange={set("panelCount")} />
                </Field>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Panel Type">
                  <select className={selectCls} value={form.panelType} onChange={set("panelType")}>
                    <option>Mono PERC</option>
                    <option>Bifacial TOPCon</option>
                    <option>Polycrystalline</option>
                    <option>HJT</option>
                  </select>
                </Field>
                <Field label="Inverter Type">
                  <select className={selectCls} value={form.inverterType} onChange={set("inverterType")}>
                    <option>Hybrid</option>
                    <option>On-Grid String</option>
                    <option>Off-Grid</option>
                    <option>Microinverter</option>
                  </select>
                </Field>
              </div>

              <Field label="Roof Type">
                <select className={selectCls} value={form.roofType} onChange={set("roofType")}>
                  <option>RCC Flat</option>
                  <option>Sloped Tiled</option>
                  <option>Metal Sheet</option>
                  <option>Elevated Ground Mount</option>
                </select>
              </Field>
            </div>
          )}

          {/* ── STEP 3: Financials ── */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Financial Summary</h2>
                <p className="text-slate-500 text-sm mt-1">Set the pricing, subsidies and payment structure.</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Gross System Price (₹)">
                  <input className={inputCls} type="number" placeholder="e.g. 345000" value={form.grossPrice} onChange={set("grossPrice")} />
                </Field>
                <Field label="Govt. Subsidy (DBT) (₹)">
                  <input className={inputCls} type="number" placeholder="e.g. 78000" value={form.subsidy} onChange={set("subsidy")} />
                </Field>
              </div>

              {/* Live Net Payable preview */}
              {form.grossPrice && (
                <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-600 font-semibold">Net Payable to Customer</p>
                    <p className="text-xs text-slate-500 mt-0.5">After government subsidy deduction</p>
                  </div>
                  <span className="text-3xl font-extrabold text-blue-700">₹{netPayable(form)}</span>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Payment Terms">
                  <select className={selectCls} value={form.paymentTerms} onChange={set("paymentTerms")}>
                    <option value="50-30-20">50% – 30% – 20%</option>
                    <option value="40-40-20">40% – 40% – 20%</option>
                    <option value="100">100% Upfront</option>
                    <option value="EMI">EMI Financing</option>
                  </select>
                </Field>
                <Field label="Advance % at Booking">
                  <select className={selectCls} value={form.advancePercent} onChange={set("advancePercent")}>
                    <option>50</option>
                    <option>40</option>
                    <option>30</option>
                    <option>100</option>
                  </select>
                </Field>
              </div>
            </div>
          )}

          {/* ── STEP 4: Review & Generate ── */}
          {step === 4 && !generated && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Review &amp; Generate</h2>
                <p className="text-slate-500 text-sm mt-1">Confirm everything looks correct before generating the official proposal.</p>
              </div>

              {/* Summary Cards */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-2">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Customer</p>
                  <p className="font-bold text-slate-900">{form.fullName}</p>
                  <p className="text-sm text-slate-500">{form.email}</p>
                  <p className="text-sm text-slate-500">{form.phone}</p>
                  <p className="text-sm text-slate-500">{form.address}</p>
                </div>
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-2">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">System Design</p>
                  <p className="font-bold text-slate-900">{form.systemSize} kWp System</p>
                  <p className="text-sm text-slate-500">{form.panelCount}x {form.panelType} Panels</p>
                  <p className="text-sm text-slate-500">{form.inverterType} Inverter</p>
                  <p className="text-sm text-slate-500">{form.roofType} Roof</p>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 space-y-3">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Financial Breakdown</p>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Gross Price</span>
                  <span className="font-semibold text-slate-900">{formatINR(form.grossPrice)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Govt. Subsidy (DBT)</span>
                  <span className="font-semibold text-emerald-600">− {formatINR(form.subsidy)}</span>
                </div>
                <div className="border-t border-blue-200 pt-3 flex justify-between">
                  <span className="font-bold text-slate-900">Net Payable</span>
                  <span className="text-2xl font-extrabold text-blue-600">₹{netPayable(form)}</span>
                </div>
                <p className="text-xs text-slate-500">Payment Terms: {form.paymentTerms} | Advance: {form.advancePercent}%</p>
              </div>

              <Button
                onClick={handleGenerate}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl py-4 text-base shadow-md"
              >
                <FileText className="w-5 h-5 mr-2" /> Generate Official Proposal
              </Button>
            </div>
          )}

          {/* ── SUCCESS ── */}
          {generated && (
            <div className="text-center py-12 space-y-4">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                <Check className="w-10 h-10 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">Proposal Generated!</h2>
              <p className="text-slate-500">Your quotation has been saved. Redirecting back to Quotations...</p>
            </div>
          )}
        </div>

        {/* Navigation Footer */}
        {!generated && (
          <div className="flex items-center justify-between px-8 py-5 border-t border-slate-100 bg-slate-50/60">
            <button
              onClick={() => step > 1 && setStep(s => s - 1)}
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-700 disabled:opacity-30"
              disabled={step === 1}
            >
              <ArrowLeft className="w-4 h-4" /> Previous Step
            </button>

            {step < 4 && (
              <Button
                onClick={() => setStep(s => s + 1)}
                disabled={!canContinue()}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl px-8 py-3 gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}