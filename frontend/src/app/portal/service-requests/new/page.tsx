"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ArrowLeft, 
  Wrench, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Calendar,
  Zap,
  Layers,
  FileQuestion
} from "lucide-react";
import { Button } from "@/components/ui/button";

const CATEGORIES = [
  { id: "Inverter Diagnostics", label: "Inverter & Power Electronics", icon: Zap, desc: "Inverter error codes, red LED blinking, sudden shutdown, or zero yield." },
  { id: "Routine AMC Panel Cleaning", label: "AMC Cleaning & Maintenance", icon: Sparkles, desc: "Scheduled dust wash, bird dropping cleaning, string checks." },
  { id: "Grid & DISCOM Net-Metering", label: "Net-Meter & DISCOM Synchronization", icon: Layers, desc: "Export reading mismatch, bi-directional meter faults, grid trip issues." },
  { id: "Physical Structure & Wiring", label: "Mounting Structure & Cables", icon: Wrench, desc: "Loose clamps, cable conduit damage, earthing pit inspection." },
  { id: "Other Technical Assistance", label: "Other Support / Query", icon: FileQuestion, desc: "Mobile app monitoring, solar generation discrepancy, general inspection." },
];

const PRIORITIES = [
  { id: "Low", label: "Low", desc: "Routine maintenance or general inquiries", color: "border-slate-200 text-slate-700 hover:border-slate-300" },
  { id: "Medium", label: "Medium", desc: "Minor efficiency drop, app sync disconnect", color: "border-blue-200 text-blue-700 bg-blue-50/40" },
  { id: "High / Urgent", label: "High / Urgent", desc: "Complete inverter failure, grid outage risk", color: "border-rose-200 text-rose-700 bg-rose-50/40" },
];

export default function RaiseServiceTicketPage() {
  const router = useRouter();

  const [category, setCategory] = useState("Inverter Diagnostics");
  const [priority, setPriority] = useState("Medium");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState("Morning (10:00 AM - 1:00 PM)");
  const [description, setDescription] = useState("");
  const [contactPhone, setContactPhone] = useState("+91 98765 43210");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setSubmitting(true);

    const ticketId = `SR-2026-${Math.floor(Math.random() * 90 + 10)}`;
    const newTicket = {
      id: ticketId,
      category,
      priority: priority.includes("High") ? "High" : priority,
      description,
      status: "In Progress",
      createdAt: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      assignedTech: "Rajesh Kumar (Lead Tech)",
      preferredDate: preferredDate || "Earliest Available",
      preferredTimeSlot,
      contactPhone,
    };

    setTimeout(async () => {
      try {
        const raw = sessionStorage.getItem("apnasolar_service_tickets");
        const list = raw ? JSON.parse(raw) : [];
        list.unshift(newTicket);
        sessionStorage.setItem("apnasolar_service_tickets", JSON.stringify(list));

        // Sync to PostgreSQL Backend
        await fetch('http://localhost:5000/api/portal/service-tickets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: `${category} Ticket`,
            category,
            priority: priority.includes("High") ? "High" : priority,
            description,
            phone: contactPhone,
            preferred_slot: preferredTimeSlot
          })
        }).catch(err => console.warn('Backend ticket sync skipped:', err));
      } catch (err) {
        console.error(err);
      }
      setSubmitting(false);
      setSubmittedId(ticketId);
    }, 1000);
  };

  if (submittedId) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl p-8 sm:p-12 space-y-6 animate-in zoom-in-95">
          <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto ring-8 ring-blue-50/50">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Ticket Logged Successfully
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight pt-2">
              Service Ticket {submittedId} Created!
            </h1>
            <p className="text-slate-500 text-sm max-w-md mx-auto">
              Our technical operations center has received your request. Technician <strong>Rajesh Kumar</strong> has been assigned to assess your system.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-left text-xs space-y-2 max-w-md mx-auto">
            <div className="flex justify-between">
              <span className="text-slate-500">Service Category:</span>
              <span className="font-bold text-slate-800">{category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Priority Level:</span>
              <span className="font-bold text-blue-600">{priority}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Visit Schedule:</span>
              <span className="font-bold text-slate-800">{preferredDate || "Within 24 Hours"} ({preferredTimeSlot.split(" ")[0]})</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Button
              onClick={() => router.push("/portal/service-requests")}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold px-7 h-11 text-sm shadow-md"
            >
              View in Service Requests →
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto pb-24 space-y-6">
      {/* Back button */}
      <Link href="/portal/service-requests" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 font-medium transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Service Requests
      </Link>

      {/* Header */}
      <div className="border-b border-slate-200/80 pb-5">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-200">
            Maintenance &amp; Diagnostics
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1.5">
          Raise Technical Service Ticket
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Report inverter anomalies, schedule certified panel washing, or request emergency on-site technician visits.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Category Picker */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-3.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            1. Select Issue Category
          </label>
          <div className="grid sm:grid-cols-2 gap-3">
            {CATEGORIES.map((c) => {
              const Icon = c.icon;
              const selected = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                    selected
                      ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20"
                      : "border-slate-200 bg-white hover:bg-slate-50/80"
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    selected ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className={`text-xs font-bold ${selected ? "text-blue-900" : "text-slate-900"}`}>{c.label}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{c.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Priority Level */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-3.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            2. Priority Urgency
          </label>
          <div className="grid sm:grid-cols-3 gap-3">
            {PRIORITIES.map((p) => {
              const selected = priority === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPriority(p.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    selected
                      ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{p.label}</span>
                    {selected && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">{p.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Issue Details & Description */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            3. Fault Symptoms &amp; Description
          </label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Please detail what is happening (e.g. Inverter displaying code Error 03 since yesterday morning, solar power generation dropped to 0 kWh...)"
            className="w-full border border-slate-200 rounded-xl p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none bg-white"
          />
        </div>

        {/* Preferred Date & Technician Slot */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            4. Preferred Visit Timing &amp; Contact
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Preferred Visit Date
              </label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> Preferred Slot
              </label>
              <select
                value={preferredTimeSlot}
                onChange={(e) => setPreferredTimeSlot(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                <option>Morning (10:00 AM - 1:00 PM)</option>
                <option>Afternoon (1:00 PM - 4:00 PM)</option>
                <option>Evening (4:00 PM - 7:00 PM)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1.5">Callback Phone Number</label>
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-between pt-2">
          <Link href="/portal/service-requests">
            <Button variant="outline" type="button" className="rounded-xl border-slate-200 font-semibold text-slate-600">
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            disabled={submitting || !description.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-8 h-12 text-sm shadow-md gap-2"
          >
            {submitting ? "Logging Ticket..." : "Submit Service Ticket"}
          </Button>
        </div>
      </form>
    </div>
  );
}