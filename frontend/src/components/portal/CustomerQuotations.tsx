'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileSpreadsheet, Download, Check, ShieldCheck, Plus, Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import TemplateManager from './TemplateManager';

interface QuotationItem {
  id: string;
  project: string;
  date: string;
  validUntil: string;
  totalAmount: string;
  subsidyDeduction: string;
  netPayable: string;
  bomSummary: string;
  warranty?: string;
}

const DEFAULT_QUOTES: QuotationItem[] = [];

export const CustomerQuotations = () => {
  const [showTemplates, setShowTemplates] = useState(false);
  const [quotations, setQuotations] = useState<QuotationItem[]>([]);
  const [isDbSynced, setIsDbSynced] = useState(false);

  const fetchQuotes = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/portal/quotations');
      if (res.ok) {
        const dbQuotes = await res.json();
        if (Array.isArray(dbQuotes)) {
          const mapped = dbQuotes.map(q => ({
            id: q.id,
            date: q.created_at ? new Date(q.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : 'Oct 01, 2026',
            project: q.title || 'Turnkey Rooftop Solar 6.5 kWp EPC',
            validUntil: 'Nov 01, 2026',
            status: q.status || 'SENT',
            advancePaid: q.advance_paid || false,
            totalAmount: q.gross_price ? `₹${Number(q.gross_price).toLocaleString('en-IN')}` : '₹3,45,000',
            subsidyDeduction: q.subsidy ? `₹${Number(q.subsidy).toLocaleString('en-IN')}` : '₹78,000',
            netPayable: q.net_payable ? `₹${Number(q.net_payable).toLocaleString('en-IN')}` : '₹2,67,000',
            bomSummary: q.bom_summary || '12x 540W Modules, 6kW Hybrid Inverter, Elevated Structure',
            warranty: q.warranty || 'Includes 25-Year Performance Warranty & DISCOM Net-Metering'
          }));
          setQuotations(mapped);
          setIsDbSynced(true);
          sessionStorage.setItem('apnasolar_quotations', JSON.stringify(mapped));
          return;
        }
        setQuotations([]);
        return;
      }
    } catch (err) {
      console.warn('Backend quotations fetch failed, using local cache:', err);
      try {
        const raw = sessionStorage.getItem('apnasolar_quotations');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setQuotations(parsed);
            return;
          }
        }
      } catch (e) {
        console.error(e);
      }
      setQuotations([]);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchQuotes();
    }, 0);
    const handleStorage = () => {
      fetchQuotes();
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const [payingQuote, setPayingQuote] = useState<QuotationItem | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState<string | null>(null);
  const [deletingQuote, setDeletingQuote] = useState<QuotationItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteQuotation = async (id: string) => {
    setIsDeleting(true);
    try {
      // 1. Try deleting from PostgreSQL database backend
      await fetch(`http://localhost:5000/api/portal/quotations/${id}`, {
        method: 'DELETE',
      });
    } catch (e) {
      console.warn('Backend delete request failed, proceeding with local delete:', e);
    }

    // 2. Remove from local state & storage
    const updated = quotations.filter((q) => q.id !== id);
    setQuotations(updated);
    try {
      sessionStorage.setItem('apnasolar_quotations', JSON.stringify(updated));
    } catch {}

    setIsDeleting(false);
    setDeletingQuote(null);
  };

  const handleDownloadPDF = (q: QuotationItem) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked. Please allow pop-ups to download the official quotation PDF.');
      return;
    }
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>ApnaSolar Quotation - ${q.id}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1e293b; padding: 40px; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #2563eb; padding-bottom: 20px; }
            .logo { font-size: 26px; font-weight: 800; color: #2563eb; letter-spacing: -0.5px; }
            .meta { text-align: right; font-size: 13px; color: #64748b; }
            .section { margin-top: 30px; }
            .section h3 { font-size: 14px; text-transform: uppercase; color: #2563eb; margin-bottom: 10px; }
            .table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            .table th, .table td { border: 1px solid #e2e8f0; padding: 12px; text-align: left; font-size: 14px; }
            .table th { background: #f8fafc; font-weight: 600; }
            .financials { margin-top: 25px; margin-left: auto; width: 320px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; }
            .financials div { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
            .total { font-weight: 800; font-size: 18px; color: #2563eb; border-top: 1px solid #cbd5e1; padding-top: 8px; }
            .footer { margin-top: 60px; font-size: 12px; color: #94a3b8; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="logo">ApnaSolar</div>
              <div style="font-size: 13px; color: #64748b; margin-top: 4px;">Engineered Solar EPC Solutions</div>
            </div>
            <div class="meta">
              <div><strong>Proposal Ref:</strong> ${q.id}</div>
              <div><strong>Date:</strong> ${q.date}</div>
              <div><strong>Valid Until:</strong> ${q.validUntil}</div>
            </div>
          </div>
          <div class="section">
            <h3>Project Details</h3>
            <p><strong>System:</strong> ${q.project}</p>
          </div>
          <div class="section">
            <h3>Bill of Materials (BOM)</h3>
            <p style="font-size: 14px; line-height: 1.6;">${q.bomSummary}</p>
          </div>
          <div class="financials">
            <div><span>Gross System Price:</span> <span>${q.totalAmount}</span></div>
            <div style="color: #059669;"><span>Govt. Subsidy (DBT):</span> <span>${q.subsidyDeduction}</span></div>
            <div class="total"><span>Net Payable:</span> <span>${q.netPayable}</span></div>
          </div>
          <div class="section" style="margin-top: 35px; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 14px;">
            <strong style="color: #065f46; font-size: 13px;">✓ Warranty & Guarantee</strong>
            <p style="font-size: 12px; color: #047857; margin: 4px 0 0;">${q.warranty || "Includes 25-Year Performance Warranty & DISCOM Net-Metering approval support."}</p>
          </div>
          <div class="footer">
            Generated via ApnaSolar Platform • Certified Tier-1 Equipment Standards
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleConfirmAdvance = (q: QuotationItem) => {
    try {
      // 1. Mark advance paid in apnasolar_quotations
      const savedQuotes = JSON.parse(sessionStorage.getItem('apnasolar_quotations') || '[]');
      const updatedQuotes = savedQuotes.map((x: QuotationItem) => x.id === q.id ? { ...x, advancePaid: true, status: 'ADVANCE_PAID' } : x);
      sessionStorage.setItem('apnasolar_quotations', JSON.stringify(updatedQuotes));

      // 2. Also register or update in apnasolar_projects so it immediately progresses into active project execution
      const existingProjects = JSON.parse(sessionStorage.getItem('apnasolar_projects') || '[]');
      const panelsCount = (q.bomSummary && typeof q.bomSummary === 'string' && q.bomSummary.includes('x'))
        ? q.bomSummary.split('x')[0]?.trim()
        : '12';

      const newProject = {
        id: `PRJ-${q.id.replace('QTN-', '')}`,
        title: q.project,
        address: 'Customer Rooftop Site',
        status: 'SURVEY_SCHEDULED',
        phase: 'survey',
        submittedDate: q.date,
        panels: panelsCount || '12',
        estimatedSavings: '₹54,000 / yr',
        netPayable: q.netPayable,
        totalAmount: q.totalAmount,
        advancePaid: true,
        assignedTo: 'Rajesh Kumar (Lead Tech)',
        quoteRef: q.id,
      };

      if (!existingProjects.some((p: { id: string }) => p.id === newProject.id)) {
        existingProjects.unshift(newProject);
        sessionStorage.setItem('apnasolar_projects', JSON.stringify(existingProjects));
      }
    } catch (e) {
      console.error(e);
    }
    setPaymentSuccess(q.id);
    setPayingQuote(null);
  };

  return (
    <div className="space-y-6">
      {/* Header + New Quote Button */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Quotations &amp; Pricing</h2>
            {isDbSynced && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                PostgreSQL Connected
              </span>
            )}
          </div>
          <p className="text-slate-600 mt-1">Review official engineered quotes, subsidy breakdowns, and bill of materials (BOM).</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Button variant="outline" onClick={() => setShowTemplates(true)} className="border-slate-300 text-slate-700 font-semibold rounded-xl px-5 shadow-sm hover:bg-slate-50">
            Manage templates
          </Button>
          <Link href="/portal/quotations/new">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold gap-2 rounded-xl px-5 shadow-md">
              <Plus className="w-4 h-4" /> New Quote
            </Button>
          </Link>
        </div>
      </div>

      {/* Quotation Cards */}
      <div className="grid gap-6">
        {quotations.length === 0 ? (
          <div className="text-center py-16 bg-white border border-slate-200/80 rounded-2xl p-8">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
              <FileSpreadsheet className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No active quotations yet</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Design your rooftop solar system in our 3D Studio or request a technical site survey to generate an official engineering quotation.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <Link href="/portal/site-designer/new">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold gap-1.5 shadow-sm">
                  <Plus className="w-3.5 h-3.5" /> Start Design & Get Quote
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          quotations.map((q) => (
          <Card key={q.id} className="bg-white border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-blue-600 px-6 py-3 text-white flex flex-wrap justify-between items-center text-sm font-medium">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4" />
                <span>Official Solar Proposal: <strong>{q.id}</strong></span>
              </div>
              <div className="flex items-center gap-3">
                <span className="bg-blue-700/80 px-2.5 py-0.5 rounded text-xs font-semibold">
                  Valid until {q.validUntil}
                </span>
                <button
                  type="button"
                  onClick={() => setDeletingQuote(q)}
                  title="Delete Quotation"
                  className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-red-500/80 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <CardContent className="p-6">
              <div className="grid md:grid-cols-3 gap-6 mb-6">
                <div className="space-y-1">
                  <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Project</span>
                  <div className="font-bold text-slate-900 text-lg">{q.project}</div>
                  <span className="text-xs text-slate-400">Created: {q.date}</span>
                </div>

                <div className="space-y-1">
                  <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Bill of Materials (BOM)</span>
                  <p className="text-xs text-slate-600 leading-relaxed">{q.bomSummary}</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Gross System Price:</span>
                      <span>{q.totalAmount}</span>
                    </div>
                    <div className="flex justify-between text-xs text-emerald-600 font-medium">
                      <span>Govt. Subsidy (DBT):</span>
                      <span>{q.subsidyDeduction}</span>
                    </div>
                  </div>
                  <div className="border-t border-slate-200 pt-2 mt-2 flex justify-between items-baseline">
                    <span className="text-xs font-bold text-slate-900">Net Payable:</span>
                    <span className="text-xl font-extrabold text-blue-600">{q.netPayable}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Includes 25-Year Performance Warranty &amp; DISCOM Net-Metering</span>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Button
                    variant="outline"
                    onClick={() => handleDownloadPDF(q)}
                    className="border-slate-300 gap-1.5 text-slate-700 w-full sm:w-auto hover:bg-slate-50"
                  >
                    <Download className="w-4 h-4" /> Download PDF Quote
                  </Button>
                  <Button
                    onClick={() => setPayingQuote(q)}
                    className="bg-blue-600 hover:bg-blue-700 text-white gap-1.5 font-bold shadow-sm w-full sm:w-auto"
                  >
                    <Check className="w-4 h-4" /> Accept &amp; Pay Advance
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setDeletingQuote(q)}
                    className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 px-2.5 h-10 rounded-xl transition-colors"
                    title="Delete Quotation"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {paymentSuccess === q.id && (
                <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Advance payment confirmed! Project moved to technical site survey &amp; engineering phase.</span>
                  </div>
                  <Link href="/portal/projects" className="font-bold underline text-emerald-700 hover:text-emerald-900">
                    View in Projects →
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        )))}
      </div>

      {/* Advance Payment Confirmation Modal */}
      {payingQuote && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-5 border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Confirm Solar Proposal</h3>
                <p className="text-xs text-slate-500 mt-0.5">{payingQuote.id} • {payingQuote.project}</p>
              </div>
              <button
                onClick={() => setPayingQuote(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Net Payable:</span>
                <span className="font-bold text-slate-900">{payingQuote.netPayable}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Advance Required (20%):</span>
                <span className="font-bold text-blue-600">
                  ₹{(Math.round((parseFloat(payingQuote.netPayable.replace(/[^\d.]/g, '') || '0') * 0.20)).toLocaleString('en-IN'))}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200/80 text-xs text-slate-500">
                Payment locks your commercial equipment allocation and schedules the site engineering team.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                variant="outline"
                onClick={() => setPayingQuote(null)}
                className="rounded-xl border-slate-200 text-slate-600 text-sm"
              >
                Cancel
              </Button>
              <Button
                variant="outline"
                onClick={() => handleConfirmAdvance(payingQuote)}
                className="rounded-xl border-blue-200 text-blue-700 hover:bg-blue-50 text-sm font-semibold"
              >
                Quick Confirm
              </Button>
              <Link href={`/portal/quotations/pay?id=${payingQuote.id}`}>
                <Button
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold gap-2 text-sm shadow-md"
                >
                  <Check className="w-4 h-4" /> Pay &amp; Start Installation →
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingQuote && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Delete Quotation?</h3>
                <p className="text-xs text-slate-500">Proposal Ref: <span className="font-semibold text-slate-800">{deletingQuote.id}</span></p>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Are you sure you want to delete this official proposal for <strong>{deletingQuote.project}</strong>? This action will remove the quote from both your portal and database.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                variant="outline"
                disabled={isDeleting}
                onClick={() => setDeletingQuote(null)}
                className="rounded-xl border-slate-200 text-slate-600 text-sm font-semibold"
              >
                Cancel
              </Button>
              <Button
                disabled={isDeleting}
                onClick={() => handleDeleteQuotation(deletingQuote.id)}
                className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold gap-2 text-sm shadow-md shadow-rose-500/20"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" /> Delete Quote
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Template Manager Modal */}
      <TemplateManager
        open={showTemplates}
        onClose={() => setShowTemplates(false)}
        onPublished={fetchQuotes}
      />
    </div>
  );
};

export default CustomerQuotations;
