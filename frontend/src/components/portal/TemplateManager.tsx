"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Plus, X, Trash2, Layers, ShieldCheck } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────
interface ScalingRule {
  id: string;
  category: string;
  item: string;
  scaleBy: string;
  factor: string;
  minimum: string;
  unit: string;
  unitPrice: string;
  gst: string;
  hsn: string;
}

interface WarrantyTerm {
  id: string;
  title: string;
  description: string;
}

interface QuoteTemplate {
  id: string;
  name: string;
  program: string;
  rules: number;
  proposalOption: string;
  status: "ACTIVE" | "DRAFT";
  isDefault: boolean;
  isOrgTemplate: boolean;
  referenceCapacity: string;
  proposalTitle: string;
  validityDays: string;
  priceTaxBasis: string;
  subsidy: string;
  scalingRules: ScalingRule[];
  specifications: string;
  warrantyTerms?: WarrantyTerm[];
  sourceSubtitle?: string;
  sourceTemplateId?: string;
}

const STORAGE_KEY = "apnasolar_quote_templates";

const DEFAULT_TEMPLATES: QuoteTemplate[] = [
  {
    id: "TPL-001", name: "Complete Solar Package • 540-550W", program: "All programs", rules: 1,
    proposalOption: "turnkey", status: "ACTIVE", isDefault: false, isOrgTemplate: false,
    referenceCapacity: "5", proposalTitle: "Solar proposal", validityDays: "15",
    priceTaxBasis: "Use item tax settings", subsidy: "0",
    sourceSubtitle: "ApnaSolar baseline • v1 • frozen when used",
    scalingRules: [{ id: "r1", category: "module", item: "540W Mono PERC Panel", scaleBy: "Per panel", factor: "1", minimum: "1", unit: "pcs", unitPrice: "14500", gst: "5", hsn: "85414011" }],
    specifications: "Tier-1 brand 540-550W mono PERC modules with 25-year linear performance warranty.",
    warrantyTerms: [
      { id: "w1", title: "Standard 25-Year Performance Warranty", description: "Guaranteed 84.8% power output at year 25 with 10-year comprehensive product workmanship warranty." },
      { id: "w2", title: "Payment & Milestone Schedule", description: "20% advance booking, 60% on material delivery at site, 20% post testing & commissioning." }
    ],
  },
  {
    id: "TPL-002", name: "Complete Solar Package • Emmvee 580W", program: "All programs", rules: 1,
    proposalOption: "DCR", status: "ACTIVE", isDefault: false, isOrgTemplate: false,
    referenceCapacity: "6", proposalTitle: "Solar proposal", validityDays: "15",
    priceTaxBasis: "Use item tax settings", subsidy: "0",
    sourceSubtitle: "ApnaSolar baseline • v1 • frozen when used",
    scalingRules: [{ id: "r2", category: "module", item: "Emmvee 580W Bifacial", scaleBy: "Per panel", factor: "1", minimum: "1", unit: "pcs", unitPrice: "16200", gst: "5", hsn: "85414011" }],
    specifications: "Emmvee 580W bifacial TOPCon modules with DCR compliance for government subsidy.",
    warrantyTerms: [
      { id: "w1", title: "DCR Tier-1 Performance Warranty", description: "27-year linear output warranty on bifacial cells with ALMM registered components." }
    ],
  },
  {
    id: "TPL-003", name: "ApnaSolar reviewed 3 kW rooftop baseline", program: "All programs", rules: 9,
    proposalOption: "reviewed platform baseline", status: "ACTIVE", isDefault: false, isOrgTemplate: false,
    referenceCapacity: "3", proposalTitle: "Solar proposal", validityDays: "15",
    priceTaxBasis: "Use item tax settings", subsidy: "78000",
    sourceSubtitle: "ApnaSolar baseline • v1 • frozen when used",
    scalingRules: [{ id: "r3", category: "module", item: "500W Mono PERC Panel", scaleBy: "Per panel", factor: "1", minimum: "6", unit: "pcs", unitPrice: "13000", gst: "5", hsn: "85414011" }],
    specifications: "ApnaSolar verified 3 kW baseline package with modules, hybrid inverter, structure, DBs, earthing kit.",
    warrantyTerms: [
      { id: "w1", title: "Comprehensive EPC Warranty", description: "5-year free comprehensive system maintenance and warranty support included." }
    ],
  },
];

const newRule = (): ScalingRule => ({
  id: "r-" + Date.now() + Math.random().toString(36).slice(2, 6),
  category: "module", item: "", scaleBy: "Per panel", factor: "1", minimum: "1", unit: "pcs", unitPrice: "0.00", gst: "5", hsn: "",
});

const newWarranty = (): WarrantyTerm => ({
  id: "w-" + Date.now() + Math.random().toString(36).slice(2, 6),
  title: "",
  description: "",
});

const newTemplate = (): QuoteTemplate => ({
  id: "TPL-" + Date.now().toString(36).toUpperCase(), name: "", program: "All programs", rules: 0,
  proposalOption: "standard", status: "DRAFT", isDefault: false, isOrgTemplate: false,
  referenceCapacity: "", proposalTitle: "Solar proposal", validityDays: "15",
  priceTaxBasis: "Use item tax settings", subsidy: "0", scalingRules: [newRule()], specifications: "",
  sourceSubtitle: "Organization • v1 • frozen when used",
  warrantyTerms: [],
});

const inp = "w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 transition-all";
const lbl = "text-[10px] font-bold text-slate-400 uppercase tracking-[0.08em] block mb-1";

// ─── Component ───────────────────────────────────────────────────────────────
export default function TemplateManager({
  open,
  onClose,
  onPublished
}: {
  open: boolean;
  onClose: () => void;
  onPublished?: () => void;
}) {
  const [templates, setTemplates] = useState<QuoteTemplate[]>([]);
  const [editing, setEditing] = useState<QuoteTemplate | null>(null);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      setTemplates(saved ? JSON.parse(saved) : DEFAULT_TEMPLATES);
      if (!saved) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_TEMPLATES));
    }, 0);
    return () => clearTimeout(timer);
  }, [open]);

  const save = (u: QuoteTemplate[]) => { setTemplates(u); sessionStorage.setItem(STORAGE_KEY, JSON.stringify(u)); };

  const handleSaveDraft = () => {
    if (!editing) return;
    const t = { ...editing, rules: editing.scalingRules.length };
    save(templates.some(x => x.id === t.id) ? templates.map(x => x.id === t.id ? t : x) : [t, ...templates]);
    setEditing(null);
  };

  const handleUseAsOrgTemplate = (target: QuoteTemplate) => {
    // If it's already a draft, open it
    if (target.status === "DRAFT") {
      setEditing(target);
      return;
    }

    // Clean base name from any existing variant suffix
    const cleanBaseName = target.name
      .replace(/\s*-\s*organization variant.*$/i, "")
      .trim();

    const orgVariantName = `${cleanBaseName} - organization variant - org`;

    // Transform this template in-place into an organization draft variant
    const updatedTemplate: QuoteTemplate = {
      ...target,
      name: orgVariantName,
      status: "DRAFT",
      isDefault: false,
      isOrgTemplate: true,
      sourceSubtitle: "Organization • v1 • frozen when used",
      rules: target.scalingRules.length,
      scalingRules: target.scalingRules.map(r => ({ ...r, id: "r-" + Math.random().toString(36).slice(2, 8) })),
      warrantyTerms: target.warrantyTerms ? target.warrantyTerms.map(w => ({ ...w, id: "w-" + Math.random().toString(36).slice(2, 8) })) : [],
    };

    save(templates.map(t => t.id === target.id ? updatedTemplate : t));
    setEditing(updatedTemplate);
  };

  const handlePublish = async (id: string) => {
    // 1. Update template status to ACTIVE
    const target = templates.find(t => t.id === id);
    const updated = templates.map(t => t.id === id ? { ...t, status: "ACTIVE" as const } : t);
    save(updated);

    if (target) {
      // 2. Calculate values from template
      const capacityNum = parseFloat(target.referenceCapacity) || 5.0;
      const ratePerWatt = 54; // standard benchmark
      const grossNum = Math.round(capacityNum * 1000 * ratePerWatt);
      const subsidyNum = target.subsidy ? parseFloat(target.subsidy) : (capacityNum >= 3 ? 78000 : capacityNum * 26000);
      const netPayableNum = Math.max(0, grossNum - subsidyNum);
      const advanceDueNum = Math.round(netPayableNum * 0.20);
      const panelsCount = Math.ceil((capacityNum * 1000) / 540);

      const idSuffix = target.id.replace(/[^a-zA-Z0-9]/g, "").slice(-4) || "888";
      const newQuoteId = `QTN-2026-${idSuffix}`;
      const validityDaysCount = parseInt(target.validityDays, 10) || 15;
      const validUntilDate = `Nov ${validityDaysCount}, 2026`;
      const createdDate = "Oct 15, 2026";

      const bomSummaryText = `${panelsCount}x 540W Tier-1 Panels • ${capacityNum} kW Inverter • Mounting Structure & Accessories`;
      const warrantySummary = (target.warrantyTerms && target.warrantyTerms.length > 0)
        ? target.warrantyTerms.map(w => w.title).join(" • ")
        : "Includes 25-Year Performance Warranty & DISCOM Net-Metering";

      const newQuotePayload = {
        id: newQuoteId,
        project: target.proposalTitle || target.name || "Turnkey Rooftop Solar Package",
        date: createdDate,
        validUntil: validUntilDate,
        totalAmount: `₹${grossNum.toLocaleString("en-IN")}`,
        subsidyDeduction: `- ₹${subsidyNum.toLocaleString("en-IN")}`,
        netPayable: `₹${netPayableNum.toLocaleString("en-IN")}`,
        bomSummary: bomSummaryText,
        warranty: warrantySummary,
        status: "SENT",
        advancePaid: false,
      };

      // 3. Save into apnasolar_quotations in sessionStorage
      try {
        const rawQuotes = sessionStorage.getItem("apnasolar_quotations");
        const existingQuotes = rawQuotes ? JSON.parse(rawQuotes) : [];
        const nextQuotes = [newQuotePayload, ...existingQuotes.filter((q: { id: string }) => q.id !== newQuoteId)];
        sessionStorage.setItem("apnasolar_quotations", JSON.stringify(nextQuotes));
      } catch (err) {
        console.error("Failed to save published quote to sessionStorage:", err);
      }

      // 4. Save into backend PostgreSQL database
      try {
        await fetch("http://localhost:5000/api/portal/quotations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: newQuoteId,
            title: newQuotePayload.project,
            system_size: `${capacityNum} kWp`,
            panel_type: "540W Mono PERC",
            inverter_type: `${capacityNum} kW Hybrid Inverter`,
            panel_count: panelsCount,
            gross_price: grossNum,
            subsidy: subsidyNum,
            net_payable: netPayableNum,
            advance_due: advanceDueNum,
            status: "SENT",
            bom_summary: bomSummaryText,
            warranty: warrantySummary
          })
        });
      } catch (err) {
        console.warn("Backend quote publish sync skipped:", err);
      }

      // 5. Fire window storage event, invoke callback and close modal so Quotations page reflects it immediately
      window.dispatchEvent(new Event("storage"));
      if (onPublished) {
        onPublished();
      }
      onClose();
    }
  };

  const handleDeleteTemplate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    save(templates.filter(t => t.id !== id));
  };

  if (!open) return null;

  /* ═══════════════════════ EDITOR ═══════════════════════ */
  if (editing) {
    const set = (f: keyof QuoteTemplate, v: string) => setEditing(p => p ? { ...p, [f]: v } : p);
    const setR = (rid: string, f: keyof ScalingRule, v: string) =>
      setEditing(p => p ? { ...p, scalingRules: p.scalingRules.map(r => r.id === rid ? { ...r, [f]: v } : r) } : p);
    const addR = () => setEditing(p => p ? { ...p, scalingRules: [...p.scalingRules, newRule()] } : p);
    const delR = (rid: string) => setEditing(p => p ? { ...p, scalingRules: p.scalingRules.filter(r => r.id !== rid) } : p);

    const addW = () => setEditing(p => p ? { ...p, warrantyTerms: [...(p.warrantyTerms || []), newWarranty()] } : p);
    const setW = (wid: string, f: keyof WarrantyTerm, v: string) =>
      setEditing(p => p ? {
        ...p,
        warrantyTerms: (p.warrantyTerms || []).map(w => w.id === wid ? { ...w, [f]: v } : w)
      } : p);
    const delW = (wid: string) =>
      setEditing(p => p ? {
        ...p,
        warrantyTerms: (p.warrantyTerms || []).filter(w => w.id !== wid)
      } : p);

    return (
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white rounded-[28px] shadow-2xl w-full max-w-[960px] max-h-[88vh] flex flex-col overflow-hidden border border-slate-200/60 ring-1 ring-black/[0.03]">
          {/* Header */}
          <div className="px-8 pt-7 pb-5 border-b border-slate-100 shrink-0 bg-gradient-to-b from-slate-50/80 to-white">
            <p className="text-[10px] font-extrabold text-blue-600 uppercase tracking-[0.12em] mb-1.5">Reusable Commercial Source</p>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[22px] font-extrabold text-slate-900 leading-tight">Edit organization template</h2>
                <p className="text-slate-400 text-[13px] mt-1.5 leading-relaxed max-w-xl">
                  Copy or create → edit details → save draft → publish for quotations. Published copies stay unchanged; New revision lets you update them safely.
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0 pt-0.5">
                <Button onClick={() => setEditing(null)} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-5 h-9 text-[13px]">
                  Back to library
                </Button>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-medium text-[13px] flex items-center gap-1 transition-colors">
                  Close <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable */}
          <div className="flex-1 overflow-y-auto p-8 space-y-5 bg-slate-50/40">
            {/* Config Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><FileText className="w-[18px] h-[18px]" /></div>
                <div><h3 className="font-bold text-[15px] text-slate-900">Template Configuration</h3><p className="text-slate-400 text-[11px]">Define the core parameters for this commercial template.</p></div>
              </div>
              <div className="grid sm:grid-cols-2 gap-x-5 gap-y-3.5">
                <div><label className={lbl}>Template Name</label><input className={inp} placeholder="e.g. 5 kW premium EPC" value={editing.name} onChange={e => set("name", e.target.value)} /></div>
                <div><label className={lbl}>Program</label><select className={inp} value={editing.program} onChange={e => set("program", e.target.value)}><option>All programs</option><option>Residential</option><option>Commercial</option><option>Industrial</option></select></div>
                <div><label className={lbl}>Reference Capacity (KW)</label><input className={inp} type="number" placeholder="Enter capacity" value={editing.referenceCapacity} onChange={e => set("referenceCapacity", e.target.value)} /></div>
                <div><label className={lbl}>Proposal Option</label><input className={inp} placeholder="standard" value={editing.proposalOption} onChange={e => set("proposalOption", e.target.value)} /></div>
                <div><label className={lbl}>Proposal Title</label><input className={inp} placeholder="Solar proposal" value={editing.proposalTitle} onChange={e => set("proposalTitle", e.target.value)} /></div>
                <div><label className={lbl}>Validity (Days)</label><input className={inp} type="number" placeholder="15" value={editing.validityDays} onChange={e => set("validityDays", e.target.value)} /></div>
                <div><label className={lbl}>Price Tax Basis</label><input className={inp} placeholder="Use item tax settings" value={editing.priceTaxBasis} onChange={e => set("priceTaxBasis", e.target.value)} /></div>
                <div><label className={lbl}>Subsidy (₹)</label><input className={inp} type="number" placeholder="0" value={editing.subsidy} onChange={e => set("subsidy", e.target.value)} /></div>
              </div>
            </div>

            {/* Scaling Rules Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center"><Layers className="w-[18px] h-[18px]" /></div>
                  <div><h3 className="font-bold text-[15px] text-slate-900">Scaling Rules</h3><p className="text-slate-400 text-[11px]">Configure equipment scaling factors per reference capacity.</p></div>
                </div>
                <Button variant="outline" onClick={addR} size="sm" className="gap-1.5 text-[12px] border-slate-200 rounded-lg h-8 font-semibold"><Plus className="w-3.5 h-3.5" /> Add rule</Button>
              </div>

              {editing.scalingRules.map((rule, idx) => (
                <div key={rule.id} className={`${idx > 0 ? "border-t border-slate-100 pt-5 mt-5" : ""}`}>
                  <div className="grid grid-cols-3 gap-3.5 mb-3">
                    <div><label className={lbl}>Category</label><input className={inp} placeholder="module" value={rule.category} onChange={e => setR(rule.id, "category", e.target.value)} /></div>
                    <div><label className={lbl}>Item / Specification</label><input className={inp} placeholder="Describe specification..." value={rule.item} onChange={e => setR(rule.id, "item", e.target.value)} /></div>
                    <div><label className={lbl}>Scale By</label><select className={inp} value={rule.scaleBy} onChange={e => setR(rule.id, "scaleBy", e.target.value)}><option>Per panel</option><option>Per kW</option><option>Fixed</option></select></div>
                  </div>
                  <div className="grid grid-cols-4 gap-3.5 mb-3">
                    <div><label className={lbl}>Factor</label><input className={inp} type="number" value={rule.factor} onChange={e => setR(rule.id, "factor", e.target.value)} /></div>
                    <div><label className={lbl}>Minimum</label><input className={inp} type="number" value={rule.minimum} onChange={e => setR(rule.id, "minimum", e.target.value)} /></div>
                    <div><label className={lbl}>Unit</label><input className={inp} value={rule.unit} onChange={e => setR(rule.id, "unit", e.target.value)} /></div>
                    <div><label className={lbl}>Unit Price (₹)</label><input className={inp} type="number" value={rule.unitPrice} onChange={e => setR(rule.id, "unitPrice", e.target.value)} /></div>
                  </div>
                  <div className="grid grid-cols-4 gap-3.5 items-end">
                    <div><label className={lbl}>GST %</label><input className={inp} type="number" value={rule.gst} onChange={e => setR(rule.id, "gst", e.target.value)} /></div>
                    <div><label className={lbl}>HSN / SAC</label><input className={inp} placeholder="HSN code..." value={rule.hsn} onChange={e => setR(rule.id, "hsn", e.target.value)} /></div>
                    <div />
                    <div className="flex justify-end pb-0.5">
                      {editing.scalingRules.length > 1 && (
                        <button onClick={() => delR(rule.id)} className="w-9 h-9 rounded-lg bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 flex items-center justify-center transition-all">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Specifications */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <label className={lbl}>Brands, Equipment Specifications and Scope</label>
              <textarea rows={4} className={inp + " resize-none"} placeholder="Detailed specification text..." value={editing.specifications} onChange={e => set("specifications", e.target.value)} />
            </div>

            {/* Warranty & Terms Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                    <ShieldCheck className="w-[18px] h-[18px]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[15px] text-slate-900">Warranty &amp; Terms</h3>
                    <p className="text-slate-400 text-[11px]">Payment conditions, timelines, and warranty details.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={addW}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[12px] font-semibold text-amber-700 bg-amber-50/80 hover:bg-amber-100 border border-amber-200 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-600" /> Add term
                </button>
              </div>

              {(!editing.warrantyTerms || editing.warrantyTerms.length === 0) ? (
                <div className="text-xs text-slate-400 italic py-2">
                  No custom warranty &amp; terms added yet. Click &quot;+ Add term&quot; to specify warranty guarantees or milestone conditions.
                </div>
              ) : (
                <div className="space-y-3.5 pt-1">
                  {editing.warrantyTerms.map((w) => (
                    <div key={w.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <input
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                          placeholder="Term Title (e.g. 25-Year Performance Guarantee)"
                          value={w.title}
                          onChange={e => setW(w.id, "title", e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={() => delW(w.id)}
                          className="w-8 h-8 rounded-lg bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 flex items-center justify-center shrink-0 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
                        placeholder="Detailed terms, payment conditions, or exclusions..."
                        value={w.description}
                        onChange={e => setW(w.id, "description", e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="px-8 py-4 border-t border-slate-100 bg-white flex items-center justify-between shrink-0">
            <p className="text-[13px] text-slate-400">Publish freezes this version. Future edits start a new revision.</p>
            <Button onClick={handleSaveDraft} disabled={!editing.name} className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-7 h-10 text-[13px] disabled:opacity-40 shadow-sm">
              Save draft changes
            </Button>
          </div>
        </div>
      </div>
    );
  }

  /* ═══════════════════════ LIBRARY ═══════════════════════ */
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 transition-all duration-300">
      <div className="bg-white rounded-[28px] shadow-2xl w-full max-w-[1060px] h-[88vh] flex flex-col overflow-hidden border border-slate-200/80 ring-1 ring-black/[0.05]">
        {/* Header */}
        <div className="px-8 pt-7 pb-5 border-b border-slate-100 shrink-0 bg-gradient-to-b from-slate-50/90 via-white to-white">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <p className="text-[10px] font-extrabold text-blue-600 uppercase tracking-[0.14em]">Reusable Commercial Source</p>
          </div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[23px] font-extrabold text-slate-900 tracking-tight leading-tight">Commercial templates</h2>
              <p className="text-slate-500 text-[13px] mt-1.5 leading-relaxed max-w-xl">
                Copy or create → edit details → save draft → publish for quotations. Published copies stay unchanged; New revision lets you update them safely.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0 pt-0.5">
              <Button onClick={() => setEditing(newTemplate())} variant="outline" className="gap-2 border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-800 rounded-xl font-semibold h-9 text-[13px] shadow-sm transition-all">
                <Plus className="w-3.5 h-3.5 text-blue-600" /> New template
              </Button>
              <button onClick={onClose} className="text-slate-400 hover:text-slate-700 font-medium text-[13px] flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-100/80 transition-colors">
                Close <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Table Body */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/30">
          <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm min-w-[880px]">
            {/* Column headers */}
            <div className="grid grid-cols-[1fr_110px_65px_150px_95px_220px] gap-3 px-6 py-3.5 border-b border-slate-100 bg-slate-50/70 items-center">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.09em]">Template / Version</div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.09em]">Program</div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.09em] text-center">Rules</div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.09em]">Proposal Option</div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.09em] text-center">Status</div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.09em] text-right pr-6">Action</div>
            </div>

            {templates.length === 0 && (
              <div className="text-center py-20 text-slate-300">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center mx-auto mb-3.5 shadow-sm">
                  <FileText className="w-6 h-6" />
                </div>
                <p className="font-bold text-slate-600 text-sm">No templates configured yet</p>
                <p className="text-slate-400 text-xs mt-1">Click &quot;+ New template&quot; to build your first standardized proposal.</p>
              </div>
            )}

            {templates.map((t, idx) => (
              <div
                key={t.id}
                className={`group grid grid-cols-[1fr_110px_65px_150px_95px_220px] gap-3 px-6 py-4 items-center transition-all duration-150 hover:bg-slate-50/80 ${
                  idx < templates.length - 1 ? "border-b border-slate-100/90" : ""
                }`}
              >
                {/* Name */}
                <div className="flex items-center gap-3.5 min-w-0 pr-2">
                  <div className="w-9 h-9 rounded-xl bg-blue-50/80 border border-blue-100/60 text-blue-600 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                    <FileText className="w-[17px] h-[17px]" />
                  </div>
                  <div className="min-w-0">
                    <button
                      onClick={() => setEditing({ ...t })}
                      className="font-bold text-slate-900 text-[13.5px] hover:text-blue-600 text-left transition-colors truncate block max-w-full"
                    >
                      {t.name || "Untitled"}
                    </button>
                    <p className="text-[10.5px] text-slate-400 mt-0.5 truncate flex items-center gap-1.5">
                      <span>{t.sourceSubtitle || (t.isOrgTemplate ? "Organization • v1 • frozen when used" : "ApnaSolar baseline • v1 • frozen when used")}</span>
                    </p>
                  </div>
                </div>

                {/* Program */}
                <div className="text-[12.5px] font-medium text-slate-600 truncate">{t.program === "All programs" ? "All programs" : t.program}</div>

                {/* Rules */}
                <div className="text-center">
                  <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-md bg-slate-100 text-slate-700 text-[12px] font-bold">
                    {t.scalingRules.length}
                  </span>
                </div>

                {/* Proposal Option */}
                <div className="text-[12px] text-slate-600 font-medium truncate capitalize">{t.proposalOption}</div>

                {/* Status */}
                <div className="text-center">
                  <span
                    className={`inline-block text-[9.5px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                      t.status === "ACTIVE"
                        ? "bg-blue-50 text-blue-600 border border-blue-200/70"
                        : "bg-amber-50 text-amber-600 border border-amber-200/70"
                    }`}
                  >
                    {t.status}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2">
                  <div className="flex flex-col items-end gap-1">
                    {t.status === "DRAFT" ? (
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditing({ ...t })}
                          className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50/80 h-7 px-2.5 rounded-lg shrink-0 transition-colors"
                        >
                          Edit draft
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handlePublish(t.id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold rounded-lg px-3.5 h-7 shadow-sm transition-all shrink-0 hover:shadow"
                        >
                          Publish
                        </Button>
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() => save(templates.map(x => ({ ...x, isDefault: x.id === t.id })))}
                          className={`text-[11px] font-medium transition-colors ${
                            t.isDefault ? "text-blue-600 font-semibold" : "text-slate-400 hover:text-slate-600"
                          }`}
                        >
                          {t.isDefault ? "✓ Default" : "Set as default"}
                        </button>
                        <Button
                          size="sm"
                          onClick={() => handleUseAsOrgTemplate(t)}
                          className="text-[11px] rounded-lg px-3.5 h-7 font-semibold shadow-sm bg-blue-600 hover:bg-blue-700 text-white transition-all whitespace-nowrap shrink-0 hover:shadow"
                        >
                          Use as organization template
                        </Button>
                      </>
                    )}
                  </div>

                  {/* Delete Button */}
                  <button
                    type="button"
                    title="Delete template"
                    onClick={(e) => handleDeleteTemplate(t.id, e)}
                    className="w-7 h-7 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50/80 flex items-center justify-center transition-colors shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
