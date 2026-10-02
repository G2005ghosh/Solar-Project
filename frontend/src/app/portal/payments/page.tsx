import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Download, TrendingDown } from "lucide-react";

export default function Payments() {
  const invoices = [
    { id: "INV-2026-09", date: "Sep 01, 2026", amount: "$0.00", savings: "$145.20", status: "Paid" },
    { id: "INV-2026-08", date: "Aug 01, 2026", amount: "$0.00", savings: "$152.80", status: "Paid" },
    { id: "INV-2026-07", date: "Jul 01, 2026", amount: "$12.50", savings: "$180.00", status: "Paid" },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 mb-1">Billing & Savings</h2>
        <p className="text-slate-500">Track your utility bills and solar savings over time.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">Current Bill Estimate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-bold text-slate-900 tracking-tight">$0.00</div>
            <p className="text-sm text-emerald-600 flex items-center mt-3 font-medium">
              <TrendingDown className="w-4 h-4 mr-1" /> 100% offset by solar
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[#2563eb] text-white shadow-md">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-blue-100 uppercase tracking-wider">Lifetime Savings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-bold tracking-tight">$1,450</div>
            <p className="text-sm text-blue-100 mt-3 font-medium">Since installation on Oct 12, 2025</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-slate-900">Recent Statements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-slate-100">
            {invoices.map((inv) => (
              <div key={inv.id} className="py-4 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-slate-500" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">{inv.date} Statement</div>
                    <div className="text-sm text-slate-500">{inv.id} • Saved {inv.savings}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="font-bold text-slate-900">{inv.amount}</div>
                  <Button variant="outline" size="icon" className="h-8 w-8 bg-white border-slate-200 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Download className="w-4 h-4 text-slate-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
