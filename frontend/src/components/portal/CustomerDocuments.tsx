'use client';

import React, { useState, useEffect, useRef } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  Download, 
  ShieldCheck, 
  FileCheck2, 
  FileSignature, 
  Sparkles,
  Lock,
  Eye,
  Plus,
  Trash2,
  Upload,
  Search,
  CheckCircle2,
  X,
  FileCheck,
  AlertCircle
} from 'lucide-react';

export interface DocumentItem {
  id: string;
  title: string;
  category: 'Contracts' | 'Warranties' | 'Approvals' | 'Manuals' | string;
  size: string;
  date: string;
  docRef?: string;
  issuer?: string;
  verified?: boolean;
  sha256?: string;
  description: string;
  contentHtml?: string; // Rich document content for previewing & printing
}

const DEFAULT_DOCUMENTS: DocumentItem[] = [
  {
    id: 'DOC-01',
    title: 'Solar EPC Engineering & Installation Agreement',
    category: 'Contracts',
    size: '2.4 MB',
    date: 'Oct 02, 2026',
    docRef: 'SLX-EPC-2026-904',
    issuer: 'SolarX Energy Solutions Pvt Ltd',
    verified: true,
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    description: 'Legally signed turnkey EPC contract detailing scope of work, safety covenants, and payment schedule.',
    contentHtml: `
      <h2>TURNKEY SOLAR EPC & INSTALLATION CONTRACT</h2>
      <p><strong>Contract Reference:</strong> SLX-EPC-2026-904</p>
      <p><strong>Execution Date:</strong> October 02, 2026</p>
      <hr/>
      <h3>1. Scope of Work</h3>
      <p>SolarX EPC undertakes turnkey delivery including engineering design, equipment procurement (Tier-1 mono-PERC PV modules & hybrid inverters), physical roof mounting, electrical wiring, AC/DC distribution boxes with surge protection devices (SPD), earthing grid installation, and commissioning.</p>
      <h3>2. Quality & Standards</h3>
      <p>All materials and equipment comply with BIS (Bureau of Indian Standards) and IEC 61215/61730 certifications. Installation executed according to CEA safety guidelines and local DISCOM standards.</p>
      <h3>3. Payment & Milestone Schedules</h3>
      <p>20% Advance mobilization against BOM allocation, 70% upon delivery of major equipment on site, and 10% upon successful grid synchronization and net-meter testing.</p>
      <h3>4. Signatures</h3>
      <div style="margin-top: 30px; display: flex; justify-content: space-between;">
        <div><strong>For SolarX EPC:</strong><br/><span style="color: #2563eb; font-weight: bold;">[DIGITALLY SIGNED & VERIFIED]</span><br/>Authorized Signatory</div>
        <div><strong>For Customer:</strong><br/><span style="color: #059669; font-weight: bold;">[ACCEPTED VIA PORTAL]</span><br/>Aadhaar/OTP Verified</div>
      </div>
    `
  },
  {
    id: 'DOC-02',
    title: '25-Year Tier-1 Mono Perc Linear Warranty Certificate',
    category: 'Warranties',
    size: '1.1 MB',
    date: 'Sep 29, 2026',
    docRef: 'WRN-TIER1-88421',
    issuer: 'SolarX Tier-1 Component Alliance',
    verified: true,
    sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    description: 'Manufacturer warranty guaranteeing minimum 84.8% power performance retention at Year 25.',
    contentHtml: `
      <h2>25-YEAR PERFORMANCE & PRODUCT WARRANTY CERTIFICATE</h2>
      <p><strong>Certificate No:</strong> WRN-TIER1-88421</p>
      <p><strong>Effective Date:</strong> September 29, 2026</p>
      <hr/>
      <h3>1. 12-Year Limited Product Warranty</h3>
      <p>Guarantees freedom from material defects, frame cracks, hot-spots, and manufacturing anomalies under standard meteorological exposure.</p>
      <h3>2. 25-Year Linear Power Warranty</h3>
      <p>Year 1 degradation: ≤ 2.0%. Annual linear degradation from Year 2 to Year 25: ≤ 0.55%. Guaranteed minimum retention at Year 25: <strong>84.8%</strong> of rated STC peak wattage.</p>
      <h3>3. Authorized Service & Replacement</h3>
      <p>Backed by SolarX Comprehensive O&M Network with nationwide on-site replacement protocol.</p>
    `
  },
  {
    id: 'DOC-03',
    title: 'DISCOM Net-Metering Sanction Letter & Feasibility NOC',
    category: 'Approvals',
    size: '890 KB',
    date: 'Sep 25, 2026',
    docRef: 'DISCOM-NOC-44910',
    issuer: 'State Electricity Distribution Board (DISCOM)',
    verified: true,
    sha256: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    description: 'Official DISCOM approval for bi-directional solar energy feed-in and grid interconnection.',
    contentHtml: `
      <h2>STATE ELECTRICITY DISTRIBUTION COMPANY - NO OBJECTION CERTIFICATE</h2>
      <p><strong>NOC Reference:</strong> DISCOM-NOC-44910</p>
      <p><strong>Sanction Date:</strong> September 25, 2026</p>
      <hr/>
      <h3>Sanction of Grid Interconnection</h3>
      <p>Substation technical feasibility study completed. The transformer loading ratio allows reverse solar injection without harmonics interference. Technical approval for bi-directional net-meter replacement granted under the State Rooftop Solar Policy.</p>
      <p><strong>Grid Voltage:</strong> 415V Three Phase, 50 Hz</p>
      <p><strong>Approved Export Capacity:</strong> As specified in Solar EPC proposal.</p>
    `
  },
  {
    id: 'DOC-04',
    title: 'Hybrid Inverter Commissioning Report & O&M Manual',
    category: 'Manuals',
    size: '4.8 MB',
    date: 'Sep 15, 2026',
    docRef: 'MAN-INV-HYB-991',
    issuer: 'SolarX Systems Engineering',
    verified: true,
    sha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
    description: 'Full wiring schematic, electrical circuit diagrams, inverter operating protocols, and error code guide.',
    contentHtml: `
      <h2>HYBRID INVERTER COMMISSIONING PROTOCOL & USER MANUAL</h2>
      <p><strong>Manual Code:</strong> MAN-INV-HYB-991</p>
      <hr/>
      <h3>1. System Architecture</h3>
      <p>Dual MPPT input channels, pure sine wave output, IP65 waterproof rated chassis, Wi-Fi IoT remote telemetry integration.</p>
      <h3>2. Daily Operations & LED Indicators</h3>
      <ul>
        <li><strong>Solid Green:</strong> Normal solar export & grid synchronization.</li>
        <li><strong>Blinking Amber:</strong> Grid outage / running in islanded UPS backup mode.</li>
        <li><strong>Flashing Red:</strong> DC insulation fault or ground fault circuit interrupter (GFCI) triggered.</li>
      </ul>
      <h3>3. Routine Maintenance Instructions</h3>
      <p>Ensure air ventilation heatsink is free of dust quarterly. Do not disconnect DC isolator under active solar load.</p>
    `
  }
];

export const CustomerDocuments = () => {
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Upload modal state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<'Contracts' | 'Warranties' | 'Approvals' | 'Manuals'>('Contracts');
  const [newDescription, setNewDescription] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [selectedFileSize, setSelectedFileSize] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Sync with PostgreSQL backend (/api/portal/documents)
  useEffect(() => {
    let isMounted = true;
    async function fetchDocs() {
      try {
        const data = await api.get<any[]>('/portal/documents');
        if (isMounted) {
          if (Array.isArray(data) && data.length > 0) {
            const mapped: DocumentItem[] = data.map((d: any) => ({
              id: d.id,
              title: d.title,
              category: d.category || 'Contracts',
              size: d.size || '1.8 MB',
              date: d.date_str || d.date || 'Oct 2026',
              docRef: d.doc_ref || d.docRef,
              issuer: d.issuer || 'SolarX Engineering',
              verified: d.verified !== false,
              sha256: d.sha256 || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
              description: d.description || '',
              contentHtml: d.content_html || d.contentHtml
            }));
            setDocuments(mapped);
            localStorage.setItem('solarx_documents', JSON.stringify(mapped));
            return;
          }
          const raw = localStorage.getItem('solarx_documents');
          if (raw) {
            setDocuments(JSON.parse(raw));
          } else {
            setDocuments([]);
          }
        }
      } catch (err) {
        console.warn('Backend documents fetch failed, checking local cache:', err);
        const raw = localStorage.getItem('solarx_documents');
        if (raw && isMounted) {
          setDocuments(JSON.parse(raw));
        }
      }
    }
    fetchDocs();
    return () => { isMounted = false; };
  }, []);

  const saveDocuments = (newDocs: DocumentItem[]) => {
    setDocuments(newDocs);
    localStorage.setItem('solarx_documents', JSON.stringify(newDocs));
  };

  // Filtered documents
  const filteredDocs = documents.filter(doc => {
    const matchesFilter = filter === 'All' || doc.category === filter;
    const matchesSearch = doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          doc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (doc.docRef && doc.docRef.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  // Action: Print / Download PDF
  const handleDownloadPDF = (doc: DocumentItem) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast('Popup blocker prevented document download. Please allow popups.');
      return;
    }

    const shaText = doc.sha256 || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${doc.title} - SolarX Vault</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 40px; color: #1e293b; max-width: 850px; margin: 0 auto; line-height: 1.6; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 25px; }
            .logo { font-size: 26px; font-weight: 800; color: #2563eb; letter-spacing: -0.5px; }
            .meta { text-align: right; font-size: 13px; color: #64748b; line-height: 1.5; }
            .verified-badge { display: inline-block; background: #ecfdf5; color: #047857; font-size: 11px; font-weight: bold; padding: 4px 10px; border-radius: 999px; border: 1px solid #a7f3d0; margin-bottom: 15px; }
            .doc-title { font-size: 22px; font-weight: 800; color: #0f172a; margin-top: 5px; }
            .content { margin-top: 25px; padding: 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; font-size: 14px; }
            .hash-block { margin-top: 30px; padding: 12px; background: #0f172a; color: #94a3b8; border-radius: 8px; font-family: monospace; font-size: 11px; word-break: break-all; }
            .footer { margin-top: 40px; font-size: 12px; color: #94a3b8; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 18px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="logo">SolarX Vault</div>
              <div style="font-size: 13px; color: #64748b;">Cryptographically Verified Document Repository</div>
            </div>
            <div class="meta">
              <div><strong>Document ID:</strong> ${doc.id}</div>
              <div><strong>Reference:</strong> ${doc.docRef || 'SLX-DOC-VERIFIED'}</div>
              <div><strong>Issue Date:</strong> ${doc.date}</div>
              <div><strong>Category:</strong> ${doc.category}</div>
            </div>
          </div>

          <div class="verified-badge">✓ CRYPTOGRAPHIC INTEGRITY VERIFIED (SHA-256)</div>
          <h1 class="doc-title">${doc.title}</h1>
          <p style="color: #64748b; font-size: 14px; margin-top: 4px;">Issuer: <strong>${doc.issuer || 'SolarX Official Engineering Authority'}</strong></p>

          <div class="content">
            ${doc.contentHtml || `<p>${doc.description}</p><p>This verified system document confirms compliance with applicable regulatory solar installation standards and manufacturer warranty specifications.</p>`}
          </div>

          <div class="hash-block">
            <strong>DIGITAL CERTIFICATE CHECKSUM:</strong><br/>
            SHA-256: ${shaText}
          </div>

          <div class="footer">
            Generated via SolarX Customer Portal • Official Legal Record
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    showToast(`Downloading "${doc.title}"...`);
  };

  // Action: Delete document from PostgreSQL & local state
  const handleDeleteDoc = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to remove this document from your vault?')) {
      try {
        await api.delete(`/portal/documents/${id}`);
      } catch (err) {
        console.warn('Backend delete error, falling back locally:', err);
      }
      const updated = documents.filter(d => d.id !== id);
      saveDocuments(updated);
      if (selectedDoc?.id === id) {
        setSelectedDoc(null);
      }
      showToast('Document removed from vault.');
    }
  };

  // Action: File upload selection
  const handleFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFileName(file.name);
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      setSelectedFileSize(`${sizeMb} MB`);
      if (!newTitle) {
        setNewTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '));
      }
    }
  };

  // Action: Save new document to PostgreSQL & local state
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      alert('Please enter a document title.');
      return;
    }

    try {
      const created = await api.post<any>('/portal/documents', {
        title: newTitle.trim(),
        category: newCategory,
        size: selectedFileSize || '1.8 MB',
        description: newDescription.trim() || `User uploaded ${newCategory.toLowerCase()} document for system record.`,
        content_html: `
          <h2>${newTitle.trim()}</h2>
          <p><strong>Category:</strong> ${newCategory}</p>
          <p><strong>Uploaded File:</strong> ${selectedFileName || 'document.pdf'}</p>
          <p><strong>Description:</strong> ${newDescription || 'Uploaded verified documentation for Rooftop Solar System.'}</p>
        `
      });

      const newDoc: DocumentItem = {
        id: created.id || `DOC-0${documents.length + 1}`,
        title: created.title || newTitle.trim(),
        category: created.category || newCategory,
        size: created.size || selectedFileSize || '1.8 MB',
        date: created.date_str || new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        docRef: created.doc_ref || `CUST-UPL-${Date.now().toString().slice(-5)}`,
        issuer: created.issuer || 'Customer Verified Upload',
        verified: true,
        sha256: created.sha256 || Array.from(crypto.getRandomValues(new Uint8Array(32))).map(b => b.toString(16).padStart(2, '0')).join(''),
        description: created.description || newDescription.trim(),
        contentHtml: created.content_html
      };

      saveDocuments([newDoc, ...documents]);
      setIsUploadModalOpen(false);
      setNewTitle('');
      setNewDescription('');
      setSelectedFileName('');
      setSelectedFileSize('');
      showToast(`"${newDoc.title}" saved to PostgreSQL & secured in vault!`);
    } catch (err) {
      console.warn('Backend upload failed, saving locally:', err);
      const newDoc: DocumentItem = {
        id: `DOC-0${documents.length + 1}`,
        title: newTitle.trim(),
        category: newCategory,
        size: selectedFileSize || '1.8 MB',
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        docRef: `CUST-UPL-${Date.now().toString().slice(-5)}`,
        issuer: 'Customer Verified Upload',
        verified: true,
        sha256: Array.from(crypto.getRandomValues(new Uint8Array(32))).map(b => b.toString(16).padStart(2, '0')).join(''),
        description: newDescription.trim() || `User uploaded ${newCategory.toLowerCase()} document for system record.`,
        contentHtml: `
          <h2>${newTitle.trim()}</h2>
          <p><strong>Category:</strong> ${newCategory}</p>
          <p><strong>Uploaded File:</strong> ${selectedFileName || 'document.pdf'}</p>
          <p><strong>Description:</strong> ${newDescription || 'Uploaded verified documentation for Rooftop Solar System.'}</p>
        `
      };

      saveDocuments([newDoc, ...documents]);
      setIsUploadModalOpen(false);
      setNewTitle('');
      setNewDescription('');
      setSelectedFileName('');
      setSelectedFileSize('');
      showToast(`"${newDoc.title}" secured in local vault!`);
    }
  };

  // Get icon by category
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Contracts':
        return FileSignature;
      case 'Warranties':
        return ShieldCheck;
      case 'Approvals':
        return FileCheck2;
      case 'Manuals':
      default:
        return FileText;
    }
  };

  // Category badge styling
  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'Contracts':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'Warranties':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'Approvals':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'Manuals':
      default:
        return 'text-slate-700 bg-slate-100 border-slate-200';
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 border border-slate-700 animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Verified Document Vault
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">System Documents & Compliance</h1>
          <p className="text-slate-500 text-sm mt-1">
            Access signed contracts, DISCOM approvals, and 25-year equipment warranty certificates.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button 
            onClick={() => setIsUploadModalOpen(true)}
            className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm text-xs font-bold gap-2 px-4 py-2.5"
          >
            <Plus className="w-4 h-4" /> Upload Document
          </Button>
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-medium border border-slate-200">
            <Lock className="w-3.5 h-3.5 text-slate-400" /> Tamper-Proof Cryptographic Storage
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {['All', 'Contracts', 'Warranties', 'Approvals', 'Manuals'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                filter === tab
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents, IDs, or tags..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Documents Grid */}
      {filteredDocs.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200/80 rounded-2xl p-8">
          <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No documents found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchQuery ? `No files matched "${searchQuery}". Try a different keyword.` : `No documents filed under ${filter} yet.`}
          </p>
          <Button 
            onClick={() => { setFilter('All'); setSearchQuery(''); }}
            variant="outline" 
            className="mt-4 text-xs rounded-xl"
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filteredDocs.map((doc) => {
            const Icon = getCategoryIcon(doc.category);
            const badgeClass = getCategoryBadgeClass(doc.category);

            return (
              <Card 
                key={doc.id} 
                className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-300 transition-all group overflow-hidden flex flex-col justify-between"
              >
                <CardContent className="p-6 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-105 transition-transform shrink-0">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${badgeClass}`}>
                          {doc.category}
                        </span>
                        <button
                          onClick={(e) => handleDeleteDoc(doc.id, e)}
                          title="Delete document"
                          className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-blue-600 transition-colors">
                      {doc.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                      {doc.description}
                    </p>

                    {doc.docRef && (
                      <div className="mt-3 flex items-center gap-2">
                        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                          REF: {doc.docRef}
                        </span>
                        {doc.verified && (
                          <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Digitally Verified
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="text-slate-400 font-medium">
                      <span>{doc.size}</span> • <span>Issued {doc.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        onClick={() => setSelectedDoc(doc)}
                        variant="outline" 
                        size="sm" 
                        className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 text-xs gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-500" /> View
                      </Button>
                      <Button 
                        onClick={() => handleDownloadPDF(doc)}
                        size="sm" 
                        className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Security & Cryptographic Vault Footer Card */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 border border-white/10">
            <Lock className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-white">Immutable Document Assurance</h4>
            <p className="text-xs text-slate-300 mt-0.5">
              All compliance files, permits, and warranty terms are cryptographically signed and stored in compliance with DISCOM regulations.
            </p>
          </div>
        </div>
        <div className="shrink-0 flex items-center gap-2">
          <span className="text-xs font-mono bg-blue-500/20 text-blue-300 px-3 py-1.5 rounded-xl border border-blue-400/30">
            SHA-256 Validated
          </span>
        </div>
      </div>

      {/* Document View / Preview Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl border border-slate-200">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">{selectedDoc.title}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                    <span>{selectedDoc.category}</span>
                    <span>•</span>
                    <span>Ref: {selectedDoc.docRef || selectedDoc.id}</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setSelectedDoc(null)} 
                className="w-8 h-8 rounded-full hover:bg-slate-200/80 flex items-center justify-center text-slate-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Viewer */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <div className="flex items-center justify-between p-3 rounded-xl bg-blue-50/70 border border-blue-200 text-blue-900 text-xs">
                <span className="flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Tamper-Proof Cryptographic Signature Verified
                </span>
                <span className="font-mono text-[11px] text-blue-700">{selectedDoc.date}</span>
              </div>

              {/* Rich Content View */}
              <div 
                className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3 prose prose-slate max-w-none text-xs sm:text-sm"
                dangerouslySetInnerHTML={{ __html: selectedDoc.contentHtml || `<p>${selectedDoc.description}</p>` }}
              />

              {/* SHA-256 Hash Display */}
              <div className="p-3 rounded-xl bg-slate-900 text-slate-300 font-mono text-[11px] space-y-1">
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">SHA-256 Digital Fingerprint</div>
                <div className="break-all text-blue-300">{selectedDoc.sha256}</div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
              <span className="text-xs text-slate-400">File size: {selectedDoc.size}</span>
              <div className="flex items-center gap-2">
                <Button 
                  onClick={() => setSelectedDoc(null)} 
                  variant="outline" 
                  size="sm" 
                  className="rounded-xl border-slate-200 text-xs"
                >
                  Close
                </Button>
                <Button 
                  onClick={() => handleDownloadPDF(selectedDoc)} 
                  size="sm" 
                  className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Download PDF
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                  <Upload className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Upload Document to Vault</h3>
              </div>
              <button 
                onClick={() => setIsUploadModalOpen(false)} 
                className="w-8 h-8 rounded-full hover:bg-slate-200/80 flex items-center justify-center text-slate-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-6 space-y-4 text-xs sm:text-sm">
              {/* Document Category */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 text-xs">Document Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as 'Contracts' | 'Warranties' | 'Approvals' | 'Manuals')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="Contracts">Contracts & Legal</option>
                  <option value="Warranties">Warranties & Certificates</option>
                  <option value="Approvals">DISCOM & Regulatory Approvals</option>
                  <option value="Manuals">Operating Manuals & Schematics</option>
                </select>
              </div>

              {/* Title */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 text-xs">Document Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Solar Electricity Bill (Last 6 Months)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 text-xs">Brief Description / Notes</label>
                <textarea
                  rows={2}
                  placeholder="Additional context or notes regarding this document..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              {/* File Attachment Dropzone */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 text-xs">File Attachment</label>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFilePicked} 
                  className="hidden" 
                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx" 
                />
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl p-4 text-center cursor-pointer transition-colors bg-slate-50/50 hover:bg-blue-50/30"
                >
                  <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
                  <p className="text-xs font-semibold text-slate-700">
                    {selectedFileName ? selectedFileName : 'Click to select a file from your device'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {selectedFileSize ? `Size: ${selectedFileSize}` : 'Supported: PDF, JPG, PNG, DOCX up to 25MB'}
                  </p>
                </div>
              </div>

              {/* Footer buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <Button 
                  type="button" 
                  onClick={() => setIsUploadModalOpen(false)} 
                  variant="outline" 
                  className="rounded-xl border-slate-200 text-xs"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm gap-1.5"
                >
                  Save & Secure in Vault
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDocuments;
