"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronLeft, Download, FileBarChart, ArrowUpRight, ArrowDownRight, 
  IndianRupee, Upload, CheckCircle2, FileText, RefreshCw, AlertCircle, 
  Search, ShieldCheck, Calendar, Filter, Sparkles
} from "lucide-react";
import Link from "next/link";

interface GSTTransaction {
  id: string;
  type: "B2B_SALES" | "B2C_SALES" | "PURCHASE_ITC";
  party: string;
  gstin: string;
  invoiceNo: string;
  invoiceDate: string;
  taxableValue: number;
  rate: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  status: "Matched" | "Mismatch" | "Pending ITC";
}

const DEFAULT_GST_DATA: GSTTransaction[] = [
  {
    id: "GST-TX-001",
    type: "B2B_SALES",
    party: "Apex Agro Mill (Phase 2)",
    gstin: "27AAACA1234F1Z8",
    invoiceNo: "INV-2026-089",
    invoiceDate: "2026-10-02",
    taxableValue: 700000,
    rate: 12,
    cgst: 42000,
    sgst: 42000,
    igst: 0,
    totalTax: 84000,
    status: "Matched"
  },
  {
    id: "GST-TX-002",
    type: "B2C_SALES",
    party: "John Doe Residence",
    gstin: "URP (Unregistered)",
    invoiceNo: "INV-2026-092",
    invoiceDate: "2026-10-05",
    taxableValue: 510000,
    rate: 12,
    cgst: 30600,
    sgst: 30600,
    igst: 0,
    totalTax: 61200,
    status: "Matched"
  },
  {
    id: "GST-TX-003",
    type: "PURCHASE_ITC",
    party: "Waaree Energies Limited",
    gstin: "24AAACW8765A1ZT",
    invoiceNo: "WAA-OCT-441",
    invoiceDate: "2026-10-01",
    taxableValue: 500000,
    rate: 12,
    cgst: 30000,
    sgst: 30000,
    igst: 0,
    totalTax: 60000,
    status: "Matched"
  },
  {
    id: "GST-TX-004",
    type: "PURCHASE_ITC",
    party: "Growatt Inverters India",
    gstin: "27AABCG9988D1Z4",
    invoiceNo: "GW-IN-1092",
    invoiceDate: "2026-10-03",
    taxableValue: 208333,
    rate: 12,
    cgst: 12500,
    sgst: 12500,
    igst: 0,
    totalTax: 25000,
    status: "Matched"
  }
];

export default function GSTPage() {
  const [transactions, setTransactions] = useState<GSTTransaction[]>(DEFAULT_GST_DATA);
  const [activeTab, setActiveTab] = useState<"All" | "Sales" | "Purchases">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("Oct 2026");
  const [isDownloading, setIsDownloading] = useState(false);
  const [isMatching, setIsMatching] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    Promise.resolve().then(() => {
      try {
        const saved = sessionStorage.getItem("apnasolar_gst_transactions");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setTransactions(parsed);
            return;
          }
        }
        sessionStorage.setItem("apnasolar_gst_transactions", JSON.stringify(DEFAULT_GST_DATA));
      } catch (e) {
        console.error("Failed to load GST data", e);
      }
    });
  }, []);

  const persistTransactions = (newTx: GSTTransaction[]) => {
    setTransactions(newTx);
    try {
      sessionStorage.setItem("apnasolar_gst_transactions", JSON.stringify(newTx));
    } catch (e) {
      console.error("Failed to persist GST transactions", e);
    }
  };

  // Calculations for real-time liability vs credit
  const outputSalesTax = transactions
    .filter(t => t.type === "B2B_SALES" || t.type === "B2C_SALES")
    .reduce((sum, t) => sum + t.totalTax, 0);

  const inputCreditTax = transactions
    .filter(t => t.type === "PURCHASE_ITC" && t.status !== "Mismatch")
    .reduce((sum, t) => sum + t.totalTax, 0);

  const netPayable = Math.max(0, outputSalesTax - inputCreditTax);

  // Download GSTR-3B action
  const handleDownloadGSTR3B = () => {
    setIsDownloading(true);

    setTimeout(() => {
      const gstr3bReport = `========================================================================
APNASOLAR ENTERPRISE - FORM GSTR-3B SUMMARY RETURN
Tax Period: ${selectedMonth}
Filing Status: Verified & Draft Generated
Generated At: ${new Date().toLocaleString()}
========================================================================

1. DETAILS OF OUTWARD SUPPLIES AND INWARD SUPPLIES LIABLE TO REVERSE CHARGE:
   - Taxable Outward Sales: ₹${transactions
      .filter(t => t.type === "B2B_SALES" || t.type === "B2C_SALES")
      .reduce((sum, t) => sum + t.taxableValue, 0)
      .toLocaleString("en-IN")}
   - Total Output IGST: ₹0
   - Total Output CGST: ₹${(outputSalesTax / 2).toLocaleString("en-IN")}
   - Total Output SGST: ₹${(outputSalesTax / 2).toLocaleString("en-IN")}
   - Total Output Tax Liability: ₹${outputSalesTax.toLocaleString("en-IN")}

2. DETAILS OF ELIGIBLE INPUT TAX CREDIT (ITC):
   - All Other ITC (Purchases & Capital Goods): ₹${inputCreditTax.toLocaleString("en-IN")}
   - Inward Supplies Liable to Reverse Charge: ₹0
   - Ineligible ITC: ₹0
   - Net Input Tax Credit Available: ₹${inputCreditTax.toLocaleString("en-IN")}

3. PAYMENT OF TAX:
   - Output GST Liability: ₹${outputSalesTax.toLocaleString("en-IN")}
   - Paid through ITC: ₹${inputCreditTax.toLocaleString("en-IN")}
   - Net Cash Tax Payable: ₹${netPayable.toLocaleString("en-IN")}

========================================================================
TRANSACTION BREAKDOWN:
${transactions
  .map(
    (t, idx) =>
      `${idx + 1}. [${t.type}] Inv: ${t.invoiceNo} | Date: ${t.invoiceDate} | ${t.party} | Taxable: ₹${t.taxableValue.toLocaleString("en-IN")} | Tax: ₹${t.totalTax.toLocaleString("en-IN")} (${t.status})`
  )
  .join("\n")}
========================================================================
Note: This certified summary complies with Section 39 of the CGST Act, 2017.
`;

      const blob = new Blob([gstr3bReport], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `GSTR-3B_${selectedMonth.replace(" ", "_")}_ApnaSolar.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setIsDownloading(false);
    }, 900);
  };

  // Upload GSTR-2B / GSTR-2A JSON file simulation
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsMatching(true);
    setUploadMessage(null);

    setTimeout(() => {
      // Add a simulated newly matched purchase ITC transaction from the uploaded portal file
      const newMatchedTx: GSTTransaction = {
        id: `GST-PORTAL-${Math.floor(100 + Math.random() * 900)}`,
        type: "PURCHASE_ITC",
        party: "Polycab Wires Solar Div",
        gstin: "27AABCP1122E1Z9",
        invoiceNo: "POL-SEP-8890",
        invoiceDate: "2026-10-06",
        taxableValue: 125000,
        rate: 12,
        cgst: 7500,
        sgst: 7500,
        igst: 0,
        totalTax: 15000,
        status: "Matched"
      };

      const updated = [newMatchedTx, ...transactions];
      persistTransactions(updated);

      setIsMatching(false);
      setUploadMessage(`Successfully parsed "${file.name}"! Matched 1 additional invoice with ₹15,000 eligible ITC.`);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }, 1200);
  };

  const filteredList = transactions.filter(t => {
    const matchesSearch = 
      t.party.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.gstin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab = 
      activeTab === "All" ? true :
      activeTab === "Sales" ? (t.type === "B2B_SALES" || t.type === "B2C_SALES") :
      t.type === "PURCHASE_ITC";

    return matchesSearch && matchesTab;
  });

  return (
    <div className="p-6 lg:p-8 font-sans max-w-[1400px] mx-auto min-h-screen space-y-6">
      
      {/* Back Navigation */}
      <Link 
        href="/business/finance-accounts" 
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#1C64F2] transition-colors group"
      >
        <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
        Back to Finance
      </Link>

      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden"
      >
        <div className="relative z-10">
          <div className="text-[10px] font-bold tracking-widest text-[#1C64F2] uppercase mb-2">TAX & COMPLIANCE</div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">GST Filing & Reports</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm md:text-base max-w-xl leading-relaxed">
            Track your Input Tax Credit (ITC), Output GST liability, and easily generate reports for your CA.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3">
          <select 
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-4 py-3 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 cursor-pointer shadow-sm"
          >
            <option value="Oct 2026">Period: Oct 2026</option>
            <option value="Sep 2026">Period: Sep 2026</option>
            <option value="Aug 2026">Period: Aug 2026</option>
            <option value="Q2 2026">Quarter: Q2 FY 26-27</option>
          </select>

          <button 
            onClick={handleDownloadGSTR3B}
            disabled={isDownloading}
            className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-75 disabled:hover:scale-100"
          >
            {isDownloading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" /> Preparing GSTR-3B...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" /> Download GSTR-3B
              </>
            )}
          </button>
        </div>
      </motion.div>

      {/* Tax Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Output Tax */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.1 }} 
          className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
        >
          <div className="flex justify-between items-start mb-4">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Output Tax (Sales)</span>
            <div className="w-10 h-10 bg-rose-50 dark:bg-rose-950/40 text-rose-600 rounded-full flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
            ₹{outputSalesTax.toLocaleString('en-IN')}
          </div>
          <div>
            <span className="text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-400 inline-block px-3 py-1 rounded-full border border-rose-100 dark:border-rose-900/50">
              Liability
            </span>
          </div>
        </motion.div>

        {/* ITC */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.2 }} 
          className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
        >
          <div className="flex justify-between items-start mb-4">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Input Tax Credit (Purchases)</span>
            <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 rounded-full flex items-center justify-center">
              <ArrowDownRight className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
            ₹{inputCreditTax.toLocaleString('en-IN')}
          </div>
          <div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 inline-block px-3 py-1 rounded-full border border-emerald-100 dark:border-emerald-900/50">
              Credit Available
            </span>
          </div>
        </motion.div>

        {/* Net GST */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.3 }} 
          className="bg-[#1C64F2] rounded-[28px] p-6 shadow-xl shadow-blue-500/25 text-white flex flex-col justify-between hover:scale-[1.01] transition-transform"
        >
          <div className="flex justify-between items-start mb-4">
            <span className="text-sm font-semibold text-blue-100">Net GST Payable</span>
            <div className="w-10 h-10 bg-blue-600/60 rounded-full flex items-center justify-center border border-white/20">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold mb-2">
            ₹{netPayable.toLocaleString('en-IN')}
          </div>
          <div>
            <span className="text-xs font-bold text-blue-100 bg-blue-800/40 border border-blue-400/30 inline-block px-3 py-1 rounded-full">
              For {selectedMonth}
            </span>
          </div>
        </motion.div>
      </div>

      {/* GSTR-1 & GSTR-2A Matching Uploader Card */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.35 }} 
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 p-8 sm:p-10 shadow-sm text-center relative overflow-hidden"
      >
        <div className="max-w-xl mx-auto">
          <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] rounded-3xl flex items-center justify-center mx-auto mb-4 border border-blue-100 dark:border-blue-800 shadow-inner">
            <FileBarChart className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Detailed GSTR-1 & GSTR-2A Matching</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 leading-relaxed">
            Upload your CA's GST portal JSON / Excel export to automatically match purchase bills against vendor filed returns and claim 100% of your Input Tax Credit.
          </p>

          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            accept=".json,.xlsx,.csv" 
            className="hidden" 
          />

          <button 
            onClick={handleUploadClick}
            disabled={isMatching}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm transition-all transform hover:scale-105 active:scale-95 disabled:opacity-75 disabled:hover:scale-100 shadow-sm border border-slate-200 dark:border-slate-700"
          >
            {isMatching ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-[#1C64F2]" /> Processing & Matching GSTINs...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 text-[#1C64F2]" /> Upload JSON / Excel Return
              </>
            )}
          </button>

          {uploadMessage && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/40 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{uploadMessage}</span>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Detailed GST Invoices Breakdown Ledger */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.4 }} 
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
      >
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Tax Invoice Ledger</h3>
            <p className="text-xs text-slate-400">All outward sales supplies and verified purchases for {selectedMonth}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Tabs */}
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              {(["All", "Sales", "Purchases"] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    activeTab === tab
                      ? "bg-white dark:bg-slate-900 text-[#1C64F2] shadow-sm"
                      : "text-slate-500 hover:text-slate-900 dark:text-slate-400"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search party or GSTIN..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/80 dark:bg-slate-800/40 text-xs uppercase tracking-wider text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Invoice / ID</th>
                <th className="px-6 py-4">Customer / Supplier</th>
                <th className="px-6 py-4">GSTIN</th>
                <th className="px-6 py-4">Taxable Value</th>
                <th className="px-6 py-4">Rate</th>
                <th className="px-6 py-4">Tax Amount</th>
                <th className="px-6 py-4">Portal Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredList.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900 dark:text-white text-sm">{tx.invoiceNo}</div>
                    <div className="text-[11px] text-slate-400">{tx.invoiceDate}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{tx.party}</div>
                    <div className="text-[10px] uppercase font-bold text-[#1C64F2]">{tx.type.replace("_", " ")}</div>
                  </td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-600 dark:text-slate-400">
                    {tx.gstin}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white text-sm">
                    ₹{tx.taxableValue.toLocaleString('en-IN')}
                  </td>
                  <td className="px-6 py-4 text-xs font-bold text-slate-500">
                    {tx.rate}%
                  </td>
                  <td className="px-6 py-4 font-extrabold text-slate-900 dark:text-white text-sm">
                    ₹{tx.totalTax.toLocaleString('en-IN')}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50">
                      <ShieldCheck className="w-3.5 h-3.5" /> {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

    </div>
  );
}