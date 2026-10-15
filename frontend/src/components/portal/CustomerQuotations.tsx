'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileSpreadsheet, Download, Check, ShieldCheck, Plus } from 'lucide-react';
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

const DEFAULT_QUOTES: QuotationItem[] = [
  {
    id: 'QTN-2026-081',
    project: 'Residential Rooftop 6.5 kWp',
    date: 'Oct 02, 2026',
    validUntil: 'Oct 16, 2026',
    totalAmount: '₹3,45,000',
    subsidyDeduction: '- ₹78,000',
    netPayable: '₹2,67,000',
    bomSummary: '13x 500W Modules, 6kW Hybrid Inverter, Elevated Aluminum Structure, AC/DC DBs, Earthing Kit',
    warranty: 'Includes 25-Year Performance Warranty & DISCOM Net-Metering',
  }
];

export const CustomerQuotations = () => {
  const [showTemplates, setShowTemplates] = useState(false);
  const [quotations, setQuotations] = useState<QuotationItem[]>(DEFAULT_QUOTES);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem('solarx_quotations');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setQuotations([...parsed, ...DEFAULT_QUOTES.filter(d => !parsed.some(p => p.id === d.id))]);
            return;
          }
        }
      } catch (e) {
        console.error(e);
      }
      setQuotations(DEFAULT_QUOTES);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-6">

      {/* Header + New Quote Button */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Quotations &amp; Pricing</h2>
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
        {quotations.map((q) => (
          <Card key={q.id} className="bg-white border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-blue-600 px-6 py-3 text-white flex flex-wrap justify-between items-center text-sm font-medium">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4" />
                <span>Official Solar Proposal: <strong>{q.id}</strong></span>
              </div>
              <span className="bg-blue-700/80 px-2.5 py-0.5 rounded text-xs font-semibold">
                Valid until {q.validUntil}
              </span>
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

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <Button variant="outline" className="border-slate-300 gap-1.5 text-slate-700 w-full sm:w-auto">
                    <Download className="w-4 h-4" /> Download PDF Quote
                  </Button>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-1.5 font-bold shadow-sm w-full sm:w-auto">
                    <Check className="w-4 h-4" /> Accept &amp; Pay Advance
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Template Manager Modal */}
      <TemplateManager open={showTemplates} onClose={() => setShowTemplates(false)} />
    </div>
  );
};

export default CustomerQuotations;
