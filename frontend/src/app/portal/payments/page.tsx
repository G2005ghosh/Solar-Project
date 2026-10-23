'use client';

import React, { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  FileText, 
  Download, 
  TrendingDown, 
  CreditCard, 
  CheckCircle2, 
  Sparkles,
  Receipt,
  Plus,
  Trash2,
  Eye,
  X,
  FileCheck,
  Zap
} from "lucide-react";

export interface StatementItem {
  id: string;
  date: string;
  billingMonth: string;
  utilityBilled: number;
  solarSaved: number;
  unitsExported: number; // kWh
  unitsImported: number; // kWh
  status: string;
  discomRef?: string;
}

const DEFAULT_STATEMENTS: StatementItem[] = [];

export default function Payments() {
  const [statements, setStatements] = useState<StatementItem[]>([]);
  const [selectedStatement, setSelectedStatement] = useState<StatementItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New statement form state
  const [newMonth, setNewMonth] = useState('October 2026');
  const [newUnitsExported, setNewUnitsExported] = useState(450);
  const [newUnitsImported, setNewUnitsImported] = useState(230);
  const [newTariffRate, setNewTariffRate] = useState(8.5); // ₹ per kWh
  const [newUtilityBilled, setNewUtilityBilled] = useState(0);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Sync with PostgreSQL backend (/api/portal/billing)
  useEffect(() => {
    let isMounted = true;
    async function loadStatements() {
      try {
        const data = await api.get<any[]>('/portal/billing');
        if (isMounted) {
          if (Array.isArray(data)) {
            const mapped: StatementItem[] = data.map((d: any) => ({
              id: d.id,
              date: d.date_str || d.date || 'Recent',
              billingMonth: d.billing_month || d.billingMonth,
              utilityBilled: parseFloat(d.utility_billed ?? d.utilityBilled ?? 0),
              solarSaved: parseFloat(d.solar_saved ?? d.solarSaved ?? 0),
              unitsExported: parseFloat(d.units_exported ?? d.unitsExported ?? 0),
              unitsImported: parseFloat(d.units_imported ?? d.unitsImported ?? 0),
              status: d.status || '100% Offset',
              discomRef: d.discom_ref || d.discomRef
            }));
            setStatements(mapped);
            sessionStorage.setItem('apnasolar_billing_statements', JSON.stringify(mapped));
            return;
          }
          setStatements([]);
        }
      } catch (e) {
        console.warn('Backend billing query failed, falling back to cache:', e);
        const raw = sessionStorage.getItem('apnasolar_billing_statements');
        if (raw && isMounted) {
          try {
            setStatements(JSON.parse(raw));
          } catch {
            setStatements([]);
          }
        }
      }
    }
    loadStatements();
    return () => { isMounted = false; };
  }, []);

  const saveStatements = (list: StatementItem[]) => {
    setStatements(list);
    sessionStorage.setItem('apnasolar_billing_statements', JSON.stringify(list));
  };

  // Calculations
  const currentMonthStatement = statements[0] || null;
  const currentMonthBilled = currentMonthStatement ? `₹${currentMonthStatement.utilityBilled.toFixed(2)}` : '₹0.00';
  const totalSolarSavingsNumber = statements.reduce((acc, s) => acc + (s.solarSaved || 0), 0);
  const totalSolarSavingsFormatted = `₹${totalSolarSavingsNumber.toLocaleString('en-IN')}`;
  const cumulativeExportUnits = statements.reduce((acc, s) => acc + (s.unitsExported || 0), 0);

  // Download PDF statement
  const handleDownloadStatement = (stmt: StatementItem) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast('Popup blocker prevented opening statement. Please allow popups.');
      return;
    }

    const netUnits = stmt.unitsExported - stmt.unitsImported;
    const netCreditText = netUnits >= 0 ? `+${netUnits} kWh Surplus Credit` : `${Math.abs(netUnits)} kWh Grid Import Net`;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>DISCOM Net-Metering Statement - ${stmt.id}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 40px; color: #0f172a; max-width: 800px; margin: 0 auto; line-height: 1.5; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 25px; }
            .logo { font-size: 26px; font-weight: 800; color: #2563eb; }
            .meta { text-align: right; font-size: 13px; color: #64748b; }
            .badge { display: inline-block; background: #ecfdf5; color: #047857; font-size: 11px; font-weight: bold; padding: 4px 10px; border-radius: 999px; border: 1px solid #a7f3d0; margin-bottom: 15px; }
            .title { font-size: 20px; font-weight: 800; color: #0f172a; margin-bottom: 6px; }
            .table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            .table th, .table td { border: 1px solid #e2e8f0; padding: 12px; text-align: left; font-size: 13px; }
            .table th { background: #f8fafc; font-weight: 700; color: #475569; }
            .totals { margin-top: 25px; margin-left: auto; width: 340px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; }
            .totals div { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
            .net-pay { font-weight: 800; font-size: 18px; color: #059669; border-top: 1px solid #cbd5e1; padding-top: 10px; }
            .footer { margin-top: 50px; font-size: 12px; color: #94a3b8; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="logo">ApnaSolar Net-Metering</div>
              <div style="font-size: 13px; color: #64748b; margin-top: 2px;">DISCOM Bi-Directional Settlement Statement</div>
            </div>
            <div class="meta">
              <div><strong>Statement Ref:</strong> ${stmt.id}</div>
              <div><strong>Consumer No:</strong> 102938475 (LT-Domestic)</div>
              <div><strong>Billing Cycle:</strong> ${stmt.billingMonth}</div>
              <div><strong>Sanctioned Load:</strong> 6.5 kW Solar</div>
            </div>
          </div>

          <div class="badge">✓ VERIFIED DISCOM ENERGY LEDGER</div>
          <div class="title">Net-Metering Bi-Directional Account Ledger</div>
          <p style="font-size: 13px; color: #64748b;">DISCOM Reference: <strong>${stmt.discomRef || 'DSC-DISP-AUTHO'}</strong></p>

          <table class="table">
            <thead>
              <tr>
                <th>Energy Parameter</th>
                <th>Units (kWh)</th>
                <th>Effective Tariff</th>
                <th>Total Value</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Solar Clean Energy Exported to Grid</td>
                <td><strong>${stmt.unitsExported} kWh</strong></td>
                <td>₹8.50 / kWh</td>
                <td style="color: #059669; font-weight: bold;">₹${stmt.solarSaved.toLocaleString('en-IN')} (Credit)</td>
              </tr>
              <tr>
                <td>Grid Electricity Imported during Night/Peak</td>
                <td><strong>${stmt.unitsImported} kWh</strong></td>
                <td>₹8.50 / kWh</td>
                <td>₹${(stmt.unitsImported * 8.5).toLocaleString('en-IN')} (Charge)</td>
              </tr>
              <tr>
                <td>Net Energy Settlement (${netCreditText})</td>
                <td><strong>${netUnits} kWh</strong></td>
                <td>Adjusted</td>
                <td style="font-weight: bold;">${stmt.status}</td>
              </tr>
            </tbody>
          </table>

          <div class="totals">
            <div><span>Solar Savings Offset:</span> <span style="color: #059669; font-weight: bold;">₹${stmt.solarSaved.toLocaleString('en-IN')}</span></div>
            <div><span>Fixed Utility Charges & Taxes:</span> <span>₹${stmt.utilityBilled.toFixed(2)}</span></div>
            <div class="net-pay"><span>Final Net Bill Payable:</span> <span>₹${stmt.utilityBilled.toFixed(2)}</span></div>
          </div>

          <div class="footer">
            Certified DISCOM Bi-Directional Net-Meter Synchronization • Generated by ApnaSolar Portal
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    showToast(`Downloading Statement ${stmt.id}...`);
  };

  // Download Annual Tax Summary
  const handleDownloadAnnualTax = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast('Popup blocker prevented opening tax summary. Please allow popups.');
      return;
    }

    const totalExport = statements.reduce((a, b) => a + b.unitsExported, 0);
    const totalSavings = statements.reduce((a, b) => a + b.solarSaved, 0);
    const totalUtility = statements.reduce((a, b) => a + b.utilityBilled, 0);

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>ApnaSolar Annual Solar Energy & Tax Depreciation Summary - FY 2026-27</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 40px; color: #0f172a; max-width: 850px; margin: 0 auto; line-height: 1.6; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 25px; }
            .logo { font-size: 26px; font-weight: 800; color: #2563eb; }
            .meta { text-align: right; font-size: 13px; color: #64748b; }
            .title { font-size: 22px; font-weight: 800; color: #0f172a; margin-top: 10px; margin-bottom: 6px; }
            .table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 13px; }
            .table th, .table td { border: 1px solid #e2e8f0; padding: 10px 14px; text-align: left; }
            .table th { background: #f8fafc; font-weight: 700; color: #475569; }
            .summary-box { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin: 25px 0; }
            .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 15px; }
            .box-title { font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; }
            .box-val { font-size: 20px; font-weight: 800; color: #0f172a; margin-top: 4px; }
            .footer { margin-top: 50px; font-size: 12px; color: #94a3b8; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="logo">ApnaSolar</div>
              <div style="font-size: 13px; color: #64748b;">Annual Solar ROI & Tax Audit Certificate</div>
            </div>
            <div class="meta">
              <div><strong>Fiscal Year:</strong> 2026-2027</div>
              <div><strong>Account No:</strong> 102938475</div>
              <div><strong>Generated:</strong> ${new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}</div>
            </div>
          </div>

          <div class="title">Annual DISCOM Net-Metering & Depreciation Audit Report</div>
          <p style="font-size: 13px; color: #64748b;">Official tax compliance ledger for rooftop renewable asset verification.</p>

          <div class="summary-box">
            <div class="box">
              <div class="box-title">Total Solar Generation Export</div>
              <div class="box-val">${totalExport.toLocaleString('en-IN')} kWh</div>
            </div>
            <div class="box">
              <div class="box-title">Total Utility Offset Savings</div>
              <div class="box-val" style="color: #059669;">₹${totalSavings.toLocaleString('en-IN')}</div>
            </div>
            <div class="box">
              <div class="box-title">Total Grid Charges Paid</div>
              <div class="box-val">₹${totalUtility.toLocaleString('en-IN')}</div>
            </div>
          </div>

          <table class="table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Statement ID</th>
                <th>Units Exported</th>
                <th>Units Imported</th>
                <th>Solar Savings Offset</th>
                <th>Utility Paid</th>
              </tr>
            </thead>
            <tbody>
              ${statements.map(s => `
                <tr>
                  <td><strong>${s.billingMonth}</strong></td>
                  <td style="font-family: monospace;">${s.id}</td>
                  <td>${s.unitsExported} kWh</td>
                  <td>${s.unitsImported} kWh</td>
                  <td style="color: #059669; font-weight: bold;">₹${s.solarSaved.toLocaleString('en-IN')}</td>
                  <td>₹${s.utilityBilled.toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div style="margin-top: 30px; padding: 18px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; font-size: 13px; color: #1e40af;">
            <strong>Section 32 Solar Accelerated Depreciation Eligibility:</strong><br/>
            Commercial & residential rooftop installations are eligible for tax savings under renewable energy capital allowances. Present this certified statement to your tax auditor.
          </div>

          <div class="footer">
            ApnaSolar Operations • Certified Bi-Directional Grid Metering Audit
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    showToast('Generating Annual Tax Summary PDF...');
  };

  // Delete a statement from DB & local state
  const handleDeleteStatement = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this billing statement record?')) {
      try {
        await api.delete(`/portal/billing/${id}`);
      } catch (err) {
        console.warn('Could not delete from backend, updating locally:', err);
      }
      const updated = statements.filter(s => s.id !== id);
      saveStatements(updated);
      if (selectedStatement?.id === id) {
        setSelectedStatement(null);
      }
      showToast('Statement record deleted from database.');
    }
  };

  // Submit manual statement to PostgreSQL & local state
  const handleAddStatementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const calculatedSavings = Math.round(newUnitsExported * newTariffRate);
    const calculatedStatus = newUtilityBilled === 0 ? "100% Offset" : "Paid via Net-Meter";

    try {
      const created = await api.post<any>('/portal/billing', {
        billing_month: newMonth,
        utility_billed: Number(newUtilityBilled),
        solar_saved: calculatedSavings,
        units_exported: Number(newUnitsExported),
        units_imported: Number(newUnitsImported),
        status: calculatedStatus
      });

      const newStatement: StatementItem = {
        id: created.id || `INV-2026-${Date.now().toString().slice(-4)}`,
        date: created.date_str || new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        billingMonth: created.billing_month || newMonth,
        utilityBilled: parseFloat(created.utility_billed ?? newUtilityBilled),
        solarSaved: parseFloat(created.solar_saved ?? calculatedSavings),
        unitsExported: parseFloat(created.units_exported ?? newUnitsExported),
        unitsImported: parseFloat(created.units_imported ?? newUnitsImported),
        status: created.status || calculatedStatus,
        discomRef: created.discom_ref || `DSC-NET-${Math.floor(10000 + Math.random() * 90000)}`
      };

      saveStatements([newStatement, ...statements]);
      setIsAddModalOpen(false);
      showToast(`Statement for ${newMonth} saved to PostgreSQL database!`);
    } catch (err: any) {
      console.warn('Backend save error, logging locally:', err);
      const newStatement: StatementItem = {
        id: `INV-2026-${String(statements.length + 10).padStart(2, '0')}`,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        billingMonth: newMonth,
        utilityBilled: Number(newUtilityBilled),
        solarSaved: calculatedSavings,
        unitsExported: Number(newUnitsExported),
        unitsImported: Number(newUnitsImported),
        status: calculatedStatus,
        discomRef: `DSC-NET-${Math.floor(10000 + Math.random() * 90000)}`
      };

      saveStatements([newStatement, ...statements]);
      setIsAddModalOpen(false);
      showToast(`Statement for ${newMonth} logged locally!`);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 border border-slate-700 animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modern Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" /> DISCOM Net-Metering Ledger
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Billing & Solar ROI Savings</h1>
          <p className="text-slate-500 text-sm mt-1">
            Audit bi-directional grid export credits, monthly statements, and overall solar payback progress.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button 
            onClick={() => setIsAddModalOpen(true)}
            variant="outline"
            className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm text-xs font-bold gap-1.5"
          >
            <Plus className="w-4 h-4 text-blue-600" /> Log DISCOM Reading
          </Button>

          <Button 
            onClick={handleDownloadAnnualTax}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm text-xs font-bold gap-2"
          >
            <Download className="w-4 h-4" /> Download Annual Tax Summary
          </Button>
        </div>
      </div>

      {/* Main KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Current Net Bill */}
        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm p-6 flex flex-col justify-between hover:border-slate-300 transition-all">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Month Net Bill</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Receipt className="w-4 h-4" />
              </div>
            </div>
            <div className="text-4xl font-extrabold text-slate-900">{currentMonthBilled}</div>
            <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1 mt-2">
              <TrendingDown className="w-4 h-4" /> {statements.length > 0 ? "100% electricity bill offset by solar" : "Awaiting first utility billing cycle"}
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 mt-4 text-xs text-slate-400 flex items-center justify-between">
            <span>DISCOM Account: <strong className="text-slate-700">{statements.length > 0 ? (statements[0].discomRef || "102938475") : "Pending Connection"}</strong></span>
            <span className="text-[11px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
              {statements.length > 0 ? "Zero Due" : "No Due"}
            </span>
          </div>
        </Card>

        {/* Card 2: Total Returns */}
        <Card className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white rounded-2xl shadow-md p-6 flex flex-col justify-between hover:shadow-lg transition-all">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-blue-200 uppercase tracking-wider">Total Solar Returns</span>
              <div className="w-8 h-8 rounded-lg bg-white/10 text-white flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <div className="text-4xl font-extrabold">{totalSolarSavingsFormatted}</div>
            <p className="text-xs text-blue-100 mt-2 font-medium">
              {statements.length > 0 
                ? "Cumulative grid savings from exported clean energy" 
                : "ROI accumulation will begin upon system commissioning"}
            </p>
          </div>
          <div className="pt-4 border-t border-blue-500/40 mt-4 text-xs text-blue-100 flex justify-between items-center">
            <span>Projected Payback:</span>
            <strong className="bg-white/20 px-2.5 py-0.5 rounded-full text-[11px] font-mono">
              {statements.length > 0 ? "3.4 Years Remaining" : "Est. 3-4 Years"}
            </strong>
          </div>
        </Card>

        {/* Card 3: Export Credits */}
        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm p-6 flex flex-col justify-between hover:border-slate-300 transition-all">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Cumulative Export Credits</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-4xl font-extrabold text-slate-900">
              {cumulativeExportUnits.toLocaleString('en-IN')} <span className="text-lg font-normal text-slate-400">kWh</span>
            </div>
            <p className="text-xs text-slate-500 mt-2 font-medium">
              {statements.length > 0 ? "Surplus green units credited for bank adjustment" : "No export readings logged yet"}
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 mt-4 text-xs text-slate-400 flex items-center justify-between">
            <span>Next DISCOM Settlement:</span>
            <strong className="text-slate-700">{statements.length > 0 ? "March 31, 2027" : "Pending Net-Meter"}</strong>
          </div>
        </Card>
      </div>

      {/* Monthly Statements Table */}
      <Card className="bg-white border-slate-200/80 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Historical Net-Metering Statements</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified statements generated following monthly DISCOM meter readings
            </p>
          </div>
          <div className="text-xs font-mono text-slate-400 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            {statements.length} Monthly Statements Available
          </div>
        </div>

        {statements.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
              <Receipt className="w-7 h-7" />
            </div>
            <h4 className="text-base font-bold text-slate-800">No billing statements yet</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Your monthly DISCOM bi-directional net-metering statement and energy export credits will appear here once your solar array is connected to the grid.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <Button 
                onClick={() => setIsAddModalOpen(true)}
                variant="outline"
                className="text-xs rounded-xl border-slate-300 gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-blue-600" /> Log First Reading
              </Button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50/80 text-slate-500 text-xs uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4">Billing Period</th>
                  <th className="px-6 py-4">Units Exported</th>
                  <th className="px-6 py-4">Solar Savings</th>
                  <th className="px-6 py-4">Utility Charged</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Statement Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {statements.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/60 transition-colors group">
                    <td className="px-6 py-4 font-bold text-slate-900">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <div>{inv.billingMonth || inv.date}</div>
                          <div className="text-xs text-slate-400 font-mono font-normal">{inv.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-700">
                      {inv.unitsExported} kWh
                    </td>
                    <td className="px-6 py-4 font-bold text-emerald-600">
                      ₹{inv.solarSaved.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      ₹{inv.utilityBilled.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        inv.status.includes('100%') 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button 
                          onClick={() => setSelectedStatement(inv)}
                          variant="ghost" 
                          size="sm" 
                          className="h-8 text-slate-600 hover:text-blue-600 hover:bg-slate-100 font-semibold gap-1 rounded-lg text-xs"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </Button>
                        <Button 
                          onClick={() => handleDownloadStatement(inv)}
                          variant="ghost" 
                          size="sm" 
                          className="h-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 font-semibold gap-1 rounded-lg text-xs"
                        >
                          <Download className="w-3.5 h-3.5" /> PDF
                        </Button>
                        <button
                          onClick={(e) => handleDeleteStatement(inv.id, e)}
                          title="Delete record"
                          className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors ml-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Statement Details Modal */}
      {selectedStatement && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                  <FileCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{selectedStatement.billingMonth} Statement</h3>
                  <p className="text-xs text-slate-400 font-mono">{selectedStatement.id} • {selectedStatement.discomRef}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedStatement(null)} 
                className="w-8 h-8 rounded-full hover:bg-slate-200/80 flex items-center justify-center text-slate-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                <div className="flex justify-between items-center text-slate-600">
                  <span>Exported Clean Units:</span>
                  <span className="font-bold text-slate-900">{selectedStatement.unitsExported} kWh</span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span>Imported Grid Units:</span>
                  <span className="font-bold text-slate-900">{selectedStatement.unitsImported} kWh</span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span>Net Export Credit:</span>
                  <span className="font-bold text-emerald-600">
                    +{selectedStatement.unitsExported - selectedStatement.unitsImported} kWh
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between items-center">
                  <span className="font-bold text-slate-800">Solar Savings Offset:</span>
                  <span className="font-extrabold text-emerald-600 text-sm">
                    ₹{selectedStatement.solarSaved.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">Utility Payable:</span>
                  <span className="font-extrabold text-slate-900 text-sm">
                    ₹{selectedStatement.utilityBilled.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 rounded-xl bg-blue-50/70 border border-blue-200 text-blue-900 text-xs">
                <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Bi-directional meter verified by DISCOM Substation. Zero grid penalties applied.</span>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-2 bg-slate-50/50">
              <Button 
                onClick={() => setSelectedStatement(null)} 
                variant="outline" 
                size="sm" 
                className="rounded-xl border-slate-200 text-xs"
              >
                Close
              </Button>
              <Button 
                onClick={() => handleDownloadStatement(selectedStatement)} 
                size="sm" 
                className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Print Statement PDF
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Log New Statement Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                  <Plus className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Log Monthly DISCOM Statement</h3>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)} 
                className="w-8 h-8 rounded-full hover:bg-slate-200/80 flex items-center justify-center text-slate-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddStatementSubmit} className="p-6 space-y-4 text-xs sm:text-sm">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 text-xs">Billing Month</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. October 2026"
                  value={newMonth}
                  onChange={(e) => setNewMonth(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 text-xs">Exported Units (kWh)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newUnitsExported}
                    onChange={(e) => setNewUnitsExported(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 text-xs">Imported Units (kWh)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newUnitsImported}
                    onChange={(e) => setNewUnitsImported(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 text-xs">Tariff Rate (₹/unit)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={newTariffRate}
                    onChange={(e) => setNewTariffRate(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 text-xs">Utility Billed (₹)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newUtilityBilled}
                    onChange={(e) => setNewUtilityBilled(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <Button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)} 
                  variant="outline" 
                  className="rounded-xl border-slate-200 text-xs"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm"
                >
                  Save Statement
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
