'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  Download, 
  ShieldCheck, 
  FileCheck2, 
  FileSignature, 
  Search, 
  Filter, 
  ExternalLink,
  Sparkles,
  Lock
} from 'lucide-react';
import { useState } from 'react';

export const CustomerDocuments = () => {
  const [filter, setFilter] = useState('All');

  const docs = [
    {
      id: 'DOC-01',
      title: 'Solar EPC Engineering & Installation Agreement',
      category: 'Contracts',
      size: '2.4 MB',
      date: 'Oct 02, 2026',
      icon: FileSignature,
      badgeColor: 'text-blue-700 bg-blue-50 border-blue-200',
      description: 'Legally signed turnkey EPC contract detailing scope of work, safety covenants, and payment schedule.'
    },
    {
      id: 'DOC-02',
      title: '25-Year Tier-1 Mono Perc Linear Warranty Certificate',
      category: 'Warranties',
      size: '1.1 MB',
      date: 'Sep 29, 2026',
      icon: ShieldCheck,
      badgeColor: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      description: 'Manufacturer warranty guaranteeing minimum 84.8% power performance retention at Year 25.'
    },
    {
      id: 'DOC-03',
      title: 'DISCOM Net-Metering Sanction Letter & Feasibility NOC',
      category: 'Approvals',
      size: '890 KB',
      date: 'Sep 25, 2026',
      icon: FileCheck2,
      badgeColor: 'text-amber-700 bg-amber-50 border-amber-200',
      description: 'Official DISCOM approval for bi-directional solar energy feed-in and grid interconnection.'
    },
    {
      id: 'DOC-04',
      title: 'Hybrid Inverter Commissioning Report & O&M Manual',
      category: 'Manuals',
      size: '4.8 MB',
      date: 'Sep 15, 2026',
      icon: FileText,
      badgeColor: 'text-slate-700 bg-slate-100 border-slate-200',
      description: 'Full wiring schematic, electrical circuit diagrams, inverter operating protocols, and error code guide.'
    }
  ];

  const filteredDocs = filter === 'All' ? docs : docs.filter(d => d.category === filter);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Modern Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Verified Document Vault
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">System Documents & Compliance</h1>
          <p className="text-slate-500 text-sm mt-1">Access signed contracts, DISCOM approvals, and 25-year equipment warranty certificates.</p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" className="rounded-xl border-slate-200 text-slate-700 shadow-sm text-xs font-semibold gap-1.5">
            <Lock className="w-3.5 h-3.5 text-slate-400" /> Tamper-Proof Cryptographic Storage
          </Button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 pb-3">
        {['All', 'Contracts', 'Warranties', 'Approvals', 'Manuals'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
              filter === tab
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Document Grid */}
      <div className="grid md:grid-cols-2 gap-5">
        {filteredDocs.map((doc) => {
          const Icon = doc.icon;
          return (
            <Card key={doc.id} className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-300 transition-all group overflow-hidden">
              <CardContent className="p-6 flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${doc.badgeColor}`}>
                      {doc.category}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-blue-600 transition-colors">
                    {doc.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    {doc.description}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="text-slate-400 font-medium">
                    <span>{doc.size}</span> • <span>Issued {doc.date}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 text-xs">
                      View
                    </Button>
                    <Button size="sm" className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm gap-1.5">
                      <Download className="w-3.5 h-3.5" /> Download
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default CustomerDocuments;
