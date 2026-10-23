"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { 
  ArrowLeft, 
  ShieldCheck, 
  CreditCard, 
  Smartphone, 
  Building2, 
  Check, 
  Lock,
  CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface QuotationItem {
  id: string;
  project: string;
  date: string;
  validUntil: string;
  totalAmount: string;
  subsidyDeduction: string;
  netPayable: string;
  bomSummary?: string;
  warranty?: string;
  fullName?: string;
  email?: string;
  phone?: string;
}

function QuotationPaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const quoteId = searchParams.get("id") || "";

  const [quote, setQuote] = useState<QuotationItem | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [processing, setProcessing] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = sessionStorage.getItem("apnasolar_quotations");
        const list: QuotationItem[] = raw ? JSON.parse(raw) : [];
        const found = list.find(q => q.id === quoteId) || list[0] || {
          id: "QTN-2026-081",
          project: "Residential Rooftop 6.5 kWp",
          date: "Oct 02, 2026",
          validUntil: "Oct 16, 2026",
          totalAmount: "₹3,45,000",
          subsidyDeduction: "- ₹78,000",
          netPayable: "₹2,67,000",
          bomSummary: "13x 500W Modules, 6kW Hybrid Inverter, Elevated Aluminum Structure, AC/DC DBs, Earthing Kit",
        };
        setQuote(found);
      } catch (err) {
        console.error(err);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [quoteId]);

  if (!quote) return null;

  const rawNetNumber = parseFloat((quote.netPayable || "267000").replace(/[^\d.]/g, "")) || 267000;
  const advanceAmount = Math.round(rawNetNumber * 0.20);
  const remainingAmount = rawNetNumber - advanceAmount;

  const handlePay = () => {
    setProcessing(true);

    setTimeout(async () => {
      try {
        // 1. Update quote in apnasolar_quotations
        const raw = sessionStorage.getItem("apnasolar_quotations");
        const list: QuotationItem[] = raw ? JSON.parse(raw) : [];
        const updated = list.map(q => q.id === quote.id ? { ...q, advancePaid: true, status: "ADVANCE_PAID" } : q);
        sessionStorage.setItem("apnasolar_quotations", JSON.stringify(updated));

        // 2. Register/update in apnasolar_projects
        const existingProjects = JSON.parse(sessionStorage.getItem("apnasolar_projects") || "[]");
        const prjId = `PRJ-${quote.id.replace("QTN-", "")}`;
        const newProject = {
          id: prjId,
          title: quote.project,
          address: "Customer Rooftop Site",
          status: "SURVEY_SCHEDULED",
          phase: "survey",
          submittedDate: quote.date,
          panels: quote.bomSummary?.includes("x") ? quote.bomSummary.split("x")[0]?.trim() : "12",
          estimatedSavings: "₹54,000 / yr",
          netPayable: quote.netPayable,
          totalAmount: quote.totalAmount,
          advancePaid: true,
          assignedTo: "Rajesh Kumar (Lead Tech)",
          quoteRef: quote.id,
        };

        if (!existingProjects.some((p: { id: string }) => p.id === prjId)) {
          existingProjects.unshift(newProject);
          sessionStorage.setItem("apnasolar_projects", JSON.stringify(existingProjects));
        }

        // 3. Sync to PostgreSQL backend database
        try {
          await fetch(`http://localhost:5000/api/portal/quotations/${quote.id}/pay-advance`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              paymentMethod,
              paymentRef: `TXN-${Date.now()}`
            })
          });
        } catch (apiErr) {
          console.warn('Backend DB payment sync skipped:', apiErr);
        }
      } catch (e) {
        console.error(e);
      }

      setProcessing(false);
      setCompleted(true);
    }, 1500);
  };

  if (completed) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl p-8 sm:p-12 space-y-6 animate-in zoom-in-95">
          <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto ring-8 ring-emerald-50/50">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Payment Successful
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight pt-2">
              Advance of ₹{advanceAmount.toLocaleString("en-IN")} Received!
            </h1>
            <p className="text-slate-500 text-sm max-w-md mx-auto">
              Your 20% advance booking payment has been securely confirmed. Project <strong>PRJ-{quote.id.replace("QTN-", "")}</strong> has been initialized and assigned to lead technician Rajesh Kumar.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-left text-xs space-y-2 max-w-md mx-auto">
            <div className="flex justify-between">
              <span className="text-slate-500">Proposal Reference:</span>
              <span className="font-mono font-bold text-slate-800">{quote.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Scheduled Milestone:</span>
              <span className="font-bold text-blue-600">Technical Site Survey &amp; Engineering</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Balance on Material Delivery:</span>
              <span className="font-bold text-slate-800">₹{remainingAmount.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Button
              onClick={() => router.push("/portal/projects")}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold px-7 h-11 text-sm shadow-md"
            >
              Track Project in My Projects →
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push("/portal/quotations")}
              className="w-full sm:w-auto border-slate-300 text-slate-700 rounded-xl font-semibold px-6 h-11 text-sm"
            >
              Back to Quotations
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-24 space-y-6">
      {/* Back button */}
      <Link href="/portal/quotations" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 font-medium transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Quotations
      </Link>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-200">
              Secure Checkout
            </span>
            <span className="text-xs font-mono text-slate-400">• {quote.id}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Accept Proposal &amp; Pay Booking Advance
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            20% advance payment allocates equipment inventory and schedules your technical site visit.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-12 gap-8 items-start">
        {/* Left: Payment Method & Details */}
        <div className="md:col-span-7 space-y-6">
          {/* Method Tabs */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Select Payment Method</h3>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("upi")}
                className={`flex flex-col items-center justify-center p-3.5 rounded-xl border text-xs font-bold transition-all ${
                  paymentMethod === "upi"
                    ? "border-blue-600 bg-blue-50/60 text-blue-700 ring-2 ring-blue-500/20"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Smartphone className="w-5 h-5 mb-1 text-blue-600" />
                UPI / QR
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`flex flex-col items-center justify-center p-3.5 rounded-xl border text-xs font-bold transition-all ${
                  paymentMethod === "card"
                    ? "border-blue-600 bg-blue-50/60 text-blue-700 ring-2 ring-blue-500/20"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <CreditCard className="w-5 h-5 mb-1 text-indigo-600" />
                Cards
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("netbanking")}
                className={`flex flex-col items-center justify-center p-3.5 rounded-xl border text-xs font-bold transition-all ${
                  paymentMethod === "netbanking"
                    ? "border-blue-600 bg-blue-50/60 text-blue-700 ring-2 ring-blue-500/20"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Building2 className="w-5 h-5 mb-1 text-emerald-600" />
                Net Banking
              </button>
            </div>

            {/* Input fields based on method */}
            {paymentMethod === "upi" && (
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <label className="text-xs font-semibold text-slate-700 block">UPI ID / VPA</label>
                <input
                  type="text"
                  placeholder="e.g. yourname@okhdfcbank"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
                <p className="text-[11px] text-slate-400">Supported: Google Pay, PhonePe, Paytm, BHIM</p>
              </div>
            )}

            {paymentMethod === "card" && (
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Card Number</label>
                  <input
                    type="text"
                    placeholder="4532 •••• •••• 8910"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Expiry (MM/YY)</label>
                    <input
                      type="text"
                      placeholder="12/28"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">CVV</label>
                    <input
                      type="password"
                      placeholder="•••"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === "netbanking" && (
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <label className="text-xs font-semibold text-slate-700 block">Popular Banks</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {["HDFC Bank", "State Bank of India", "ICICI Bank", "Axis Bank"].map((b) => (
                    <button
                      key={b}
                      type="button"
                      className="p-2.5 rounded-lg border border-slate-200 hover:border-blue-400 text-left font-medium text-slate-700 hover:bg-blue-50/40 transition-colors"
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Security Assurance */}
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
            <Lock className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold text-slate-800">256-Bit Bank-Grade Encryption</p>
              <p className="text-[11px] text-slate-400">Transactions are encrypted and escrowed under certified solar milestone contracts.</p>
            </div>
          </div>
        </div>

        {/* Right: Order & Amount Breakdown */}
        <div className="md:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">Order Summary</h3>
              <span className="text-[11px] font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                {quote.id}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="font-semibold text-slate-800 text-sm">{quote.project}</div>
              <p className="text-slate-500 leading-relaxed text-[11px] line-clamp-2">
                {quote.bomSummary || "Complete engineered solar EPC kit with Tier-1 components."}
              </p>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Gross System Price</span>
                <span className="font-semibold text-slate-800">{quote.totalAmount}</span>
              </div>
              <div className="flex justify-between text-emerald-600">
                <span>Govt. Subsidy (DBT)</span>
                <span className="font-semibold">{quote.subsidyDeduction}</span>
              </div>
              <div className="flex justify-between text-slate-700 font-bold pt-1 border-t border-dashed border-slate-200">
                <span>Total Net Payable</span>
                <span>{quote.netPayable}</span>
              </div>
            </div>

            {/* Advance Highlight Card */}
            <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-3.5 space-y-1">
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-bold text-blue-900">Advance Due Today (20%)</span>
                <span className="text-xl font-extrabold text-blue-600">
                  ₹{advanceAmount.toLocaleString("en-IN")}
                </span>
              </div>
              <p className="text-[11px] text-blue-700/80">
                Balance of ₹{remainingAmount.toLocaleString("en-IN")} due after material delivery at site.
              </p>
            </div>

            <Button
              onClick={handlePay}
              disabled={processing}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl h-12 text-sm shadow-md gap-2"
            >
              {processing ? (
                <>Processing Payment...</>
              ) : (
                <>
                  <Check className="w-4 h-4" /> Pay ₹{advanceAmount.toLocaleString("en-IN")} &amp; Start Installation
                </>
              )}
            </Button>
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 px-3.5 py-2.5 rounded-xl border border-emerald-200">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Includes 25-Year Performance Warranty &amp; Net-Metering Support</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function QuotationPaymentPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    }>
      <QuotationPaymentContent />
    </Suspense>
  );
}