"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronLeft, Download, PieChart, BarChart3, TrendingUp, X
} from "lucide-react";
import Link from "next/link";

type StatementType = "pl" | "cashflow" | "balance";

export default function ReportsPage() {
  const [selectedStatement, setSelectedStatement] = useState<StatementType | null>(null);
  const [isExportingAll, setIsExportingAll] = useState(false);
  const [reportPeriod, setReportPeriod] = useState("FY 2026-27 (YTD)");

  // Financial figures for statements
  const financialSummary = {
    revenue: 4850000,
    cogs: 2950000,
    grossProfit: 1900000,
    operatingExpenses: 520000,
    netProfit: 1380000,
    operatingCashFlow: 1420000,
    investingCashFlow: -380000,
    financingCashFlow: -120000,
    netCashFlow: 920000,
    totalAssets: 6850000,
    totalLiabilities: 2150000,
    totalEquity: 4700000,
  };

  const handleExportAll = () => {
    setIsExportingAll(true);
    setTimeout(() => {
      const allReportsContent = `========================================================================
APNASOLAR ENTERPRISE - COMPREHENSIVE FINANCIAL STATEMENTS PACKAGE
Reporting Period: ${reportPeriod}
Generated: ${new Date().toLocaleString()}
========================================================================

1. STATEMENT OF PROFIT & LOSS (P&L)
   - Gross Revenue (Solar EPC & Service Contracts): ₹${financialSummary.revenue.toLocaleString('en-IN')}
   - Cost of Goods Sold (Panels, Inverters, BOS): ₹${financialSummary.cogs.toLocaleString('en-IN')}
   - GROSS PROFIT: ₹${financialSummary.grossProfit.toLocaleString('en-IN')} (39.2% Margin)
   - Operational Expenses (Salaries, Logistics, Marketing): ₹${financialSummary.operatingExpenses.toLocaleString('en-IN')}
   - NET OPERATING PROFIT: ₹${financialSummary.netProfit.toLocaleString('en-IN')} (28.5% Net Margin)

2. CASH FLOW STATEMENT
   - Net Cash from Operating Activities: ₹${financialSummary.operatingCashFlow.toLocaleString('en-IN')}
   - Net Cash from Capital / Equipment Investments: -₹${Math.abs(financialSummary.investingCashFlow).toLocaleString('en-IN')}
   - Net Cash from Financing & Debt Repayments: -₹${Math.abs(financialSummary.financingCashFlow).toLocaleString('en-IN')}
   - NET CHANGE IN CASH BALANCES: ₹${financialSummary.netCashFlow.toLocaleString('en-IN')}

3. BALANCE SHEET SUMMARY
   - Current Assets (Bank & Accounts Receivable): ₹42,00,000
   - Fixed Assets (Vehicles, Testing Lab, Tools): ₹26,50,000
   - TOTAL ASSETS: ₹${financialSummary.totalAssets.toLocaleString('en-IN')}
   - Current Liabilities (Accounts Payable & GST): ₹${financialSummary.totalLiabilities.toLocaleString('en-IN')}
   - Shareholder Equity & Retained Earnings: ₹${financialSummary.totalEquity.toLocaleString('en-IN')}
   - TOTAL LIABILITIES & EQUITY: ₹${(financialSummary.totalLiabilities + financialSummary.totalEquity).toLocaleString('en-IN')}

========================================================================
Audited for internal management review & statutory reporting.
`;

      const blob = new Blob([allReportsContent], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `ApnaSolar_Financial_Reports_${reportPeriod.replace(/\s+/g, "_")}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setIsExportingAll(false);
    }, 700);
  };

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
          <div className="text-[10px] font-bold tracking-widest text-[#1C64F2] uppercase mb-2">ANALYTICS & AUDIT</div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">Financial Reports</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm md:text-base max-w-xl leading-relaxed">
            Generate P&L statements, balance sheets, and cash flow reports automatically from your live ledger.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3">
          <select
            value={reportPeriod}
            onChange={(e) => setReportPeriod(e.target.value)}
            className="px-4 py-3 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 cursor-pointer shadow-sm"
          >
            <option value="FY 2026-27 (YTD)">Period: FY 2026-27 (YTD)</option>
            <option value="Q2 FY 2026-27">Period: Q2 FY 2026-27</option>
            <option value="Last Month (Sep 2026)">Period: Sep 2026</option>
            <option value="FY 2025-26">Period: FY 2025-26</option>
          </select>

          <button 
            onClick={handleExportAll}
            disabled={isExportingAll}
            className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-bold text-sm shadow-lg transition-all transform hover:scale-105 active:scale-95 disabled:opacity-75 disabled:hover:scale-100"
          >
            <Download className="w-5 h-5" /> {isExportingAll ? "Exporting Pack..." : "Export All (TXT / PDF)"}
          </button>
        </div>
      </motion.div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Profit and Loss */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.1 }} 
          onClick={() => setSelectedStatement("pl")}
          className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <PieChart className="w-7 h-7" />
            </div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Profit & Loss</h2>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full">
                +28.5% Net Margin
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 line-clamp-2 leading-relaxed">
              Income vs expenses over a period. See exactly how much profit you&apos;re making across EPC installations.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-sm font-extrabold text-slate-900 dark:text-white">
              Net: ₹{financialSummary.netProfit.toLocaleString('en-IN')}
            </span>
            <button className="text-[#1C64F2] font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
              View Statement <ChevronLeft className="w-4 h-4 rotate-180" />
            </button>
          </div>
        </motion.div>

        {/* Cash Flow */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.2 }} 
          onClick={() => setSelectedStatement("cashflow")}
          className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-7 h-7" />
            </div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Cash Flow</h2>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full">
                Healthy Cash Flow
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 line-clamp-2 leading-relaxed">
              Track the exact movement of cash into and out of your solar business from operations and financing.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-sm font-extrabold text-slate-900 dark:text-white">
              Net Inflow: ₹{financialSummary.netCashFlow.toLocaleString('en-IN')}
            </span>
            <button className="text-[#1C64F2] font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
              View Statement <ChevronLeft className="w-4 h-4 rotate-180" />
            </button>
          </div>
        </motion.div>

        {/* Balance Sheet */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.3 }} 
          onClick={() => setSelectedStatement("balance")}
          className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="w-14 h-14 bg-amber-50 dark:bg-amber-900/20 text-amber-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <BarChart3 className="w-7 h-7" />
            </div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Balance Sheet</h2>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-2.5 py-1 rounded-full">
                Balanced Books
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 line-clamp-2 leading-relaxed">
              Your assets, current liabilities, and owner equity at a specific point in time audited for bank loans.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-sm font-extrabold text-slate-900 dark:text-white">
              Assets: ₹{financialSummary.totalAssets.toLocaleString('en-IN')}
            </span>
            <button className="text-[#1C64F2] font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
              View Statement <ChevronLeft className="w-4 h-4 rotate-180" />
            </button>
          </div>
        </motion.div>

      </div>

      {/* Statement Modal */}
      <AnimatePresence>
        {selectedStatement && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold tracking-widest text-[#1C64F2] uppercase mb-1">
                    FINANCIAL AUDIT • {reportPeriod}
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    {selectedStatement === "pl" && "Profit & Loss Statement"}
                    {selectedStatement === "cashflow" && "Cash Flow Statement"}
                    {selectedStatement === "balance" && "Balance Sheet Statement"}
                  </h2>
                </div>
                <button 
                  onClick={() => setSelectedStatement(null)}
                  className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Statement Breakdown Content */}
              <div className="p-6 overflow-y-auto space-y-6">
                
                {/* 1. Profit & Loss View */}
                {selectedStatement === "pl" && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/50">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Operating Income</div>
                      <div className="flex justify-between py-2 border-b border-slate-200/60 dark:border-slate-700/50 text-sm font-medium">
                        <span>Residential & Commercial EPC Installations</span>
                        <span className="font-bold text-slate-900 dark:text-white">₹42,50,000</span>
                      </div>
                      <div className="flex justify-between py-2 text-sm font-medium">
                        <span>Solar AMC & Maintenance Services</span>
                        <span className="font-bold text-slate-900 dark:text-white">₹6,00,000</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-sm font-extrabold text-blue-600 dark:text-blue-400">
                        <span>Total Gross Revenue</span>
                        <span>₹{financialSummary.revenue.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/50">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Cost of Goods Sold (COGS)</div>
                      <div className="flex justify-between py-2 border-b border-slate-200/60 dark:border-slate-700/50 text-sm font-medium">
                        <span>Tier-1 Solar PV Modules</span>
                        <span className="font-bold text-slate-900 dark:text-white">₹19,20,000</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-slate-200/60 dark:border-slate-700/50 text-sm font-medium">
                        <span>Inverters, BOS, Wires & Mounting Structures</span>
                        <span className="font-bold text-slate-900 dark:text-white">₹7,80,000</span>
                      </div>
                      <div className="flex justify-between py-2 text-sm font-medium">
                        <span>Direct Installation Labor</span>
                        <span className="font-bold text-slate-900 dark:text-white">₹2,50,000</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-sm font-extrabold text-rose-600 dark:text-rose-400">
                        <span>Total COGS</span>
                        <span>-₹{financialSummary.cogs.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 flex justify-between items-center">
                      <div>
                        <div className="text-xs font-bold text-blue-600 uppercase tracking-wider">Net Operating Profit</div>
                        <div className="text-xs text-slate-500">After operational overheads and taxes</div>
                      </div>
                      <div className="text-2xl font-extrabold text-[#1C64F2]">
                        ₹{financialSummary.netProfit.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Cash Flow View */}
                {selectedStatement === "cashflow" && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/50">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Operating Activities</div>
                      <div className="flex justify-between py-2 border-b border-slate-200/60 dark:border-slate-700/50 text-sm font-medium">
                        <span>Cash Collected from Customers</span>
                        <span className="font-bold text-emerald-600">+₹41,20,000</span>
                      </div>
                      <div className="flex justify-between py-2 text-sm font-medium">
                        <span>Cash Paid to Suppliers & Operations</span>
                        <span className="font-bold text-rose-600">-₹27,00,000</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-sm font-extrabold text-slate-900 dark:text-white">
                        <span>Net Operating Cash Flow</span>
                        <span>₹{financialSummary.operatingCashFlow.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/50">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Investing & Financing</div>
                      <div className="flex justify-between py-2 border-b border-slate-200/60 dark:border-slate-700/50 text-sm font-medium">
                        <span>Purchase of Site Survey Drone & Testing Lab</span>
                        <span className="font-bold text-rose-600">-₹3,80,000</span>
                      </div>
                      <div className="flex justify-between py-2 text-sm font-medium">
                        <span>Bank Term Loan Principal Repayments</span>
                        <span className="font-bold text-rose-600">-₹1,20,000</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex justify-between items-center">
                      <div>
                        <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Net Cash Position Increase</div>
                        <div className="text-xs text-slate-500">Unrestricted liquidity across bank accounts</div>
                      </div>
                      <div className="text-2xl font-extrabold text-emerald-600">
                        +₹{financialSummary.netCashFlow.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. Balance Sheet View */}
                {selectedStatement === "balance" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/50">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Total Assets</div>
                        <div className="flex justify-between py-1.5 text-sm">
                          <span>Bank & Liquid Cash</span>
                          <span className="font-bold">₹24,50,000</span>
                        </div>
                        <div className="flex justify-between py-1.5 text-sm">
                          <span>Accounts Receivable</span>
                          <span className="font-bold">₹17,50,000</span>
                        </div>
                        <div className="flex justify-between py-1.5 text-sm">
                          <span>Solar Inventory</span>
                          <span className="font-bold">₹12,50,000</span>
                        </div>
                        <div className="flex justify-between py-1.5 text-sm">
                          <span>Fixed Property & Equipment</span>
                          <span className="font-bold">₹14,00,000</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-sm font-extrabold text-[#1C64F2]">
                          <span>Sum Assets</span>
                          <span>₹{financialSummary.totalAssets.toLocaleString('en-IN')}</span>
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/50">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Liabilities & Equity</div>
                        <div className="flex justify-between py-1.5 text-sm">
                          <span>Accounts Payable (Vendors)</span>
                          <span className="font-bold">₹16,50,000</span>
                        </div>
                        <div className="flex justify-between py-1.5 text-sm">
                          <span>Statutory GST / Tax Payable</span>
                          <span className="font-bold">₹5,00,000</span>
                        </div>
                        <div className="flex justify-between py-1.5 text-sm">
                          <span>Founder Capital & Equity</span>
                          <span className="font-bold">₹33,20,000</span>
                        </div>
                        <div className="flex justify-between py-1.5 text-sm">
                          <span>Retained Earnings</span>
                          <span className="font-bold">₹13,80,000</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-sm font-extrabold text-slate-900 dark:text-white">
                          <span>Total Equity & Liab.</span>
                          <span>₹{(financialSummary.totalLiabilities + financialSummary.totalEquity).toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Modal Footer */}
              <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50/50 dark:bg-slate-800/20">
                <button
                  onClick={() => setSelectedStatement(null)}
                  className="px-6 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}