import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUpRight, Users, Zap, IndianRupee, TrendingUp, Clock, CheckCircle2 } from "lucide-react";

export default function BusinessDashboard() {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-500 mt-1">Here is what's happening with your business today.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition shadow-sm">
            Download Report
          </button>
          <button className="px-4 py-2 bg-[#2563eb] text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition shadow-sm">
            Create Proposal
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Revenue</CardTitle>
            <IndianRupee className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">$45,231.89</div>
            <p className="text-xs text-emerald-600 flex items-center mt-1 font-medium">
              <ArrowUpRight className="w-3 h-3 mr-1" /> +20.1% from last month
            </p>
          </CardContent>
        </Card>
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Active Projects</CardTitle>
            <Zap className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">12</div>
            <p className="text-xs text-slate-500 mt-1">4 pending grid connection</p>
          </CardContent>
        </Card>
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">New Leads</CardTitle>
            <Users className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">+573</div>
            <p className="text-xs text-emerald-600 flex items-center mt-1 font-medium">
              <ArrowUpRight className="w-3 h-3 mr-1" /> +12 this week
            </p>
          </CardContent>
        </Card>
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Conversion Rate</CardTitle>
            <TrendingUp className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">24.3%</div>
            <p className="text-xs text-emerald-600 flex items-center mt-1 font-medium">
              <ArrowUpRight className="w-3 h-3 mr-1" /> +2.4% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-white border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-slate-900">Recent Installations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead className="[&_tr]:border-b border-slate-200">
                  <tr className="border-b transition-colors hover:bg-slate-50/50 data-[state=selected]:bg-slate-50">
                    <th className="h-12 px-4 text-left align-middle font-medium text-slate-500">Customer</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-slate-500">System Size</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-slate-500">Status</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-slate-500">Amount</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  <tr className="border-b border-slate-100 transition-colors hover:bg-slate-50/50">
                    <td className="p-4 align-middle font-medium text-slate-900">Liam Johnson</td>
                    <td className="p-4 align-middle text-slate-600">8.4 kW</td>
                    <td className="p-4 align-middle">
                      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">Completed</span>
                    </td>
                    <td className="p-4 align-middle text-slate-600">$12,400</td>
                  </tr>
                  <tr className="border-b border-slate-100 transition-colors hover:bg-slate-50/50">
                    <td className="p-4 align-middle font-medium text-slate-900">Olivia Smith</td>
                    <td className="p-4 align-middle text-slate-600">12.2 kW</td>
                    <td className="p-4 align-middle">
                      <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">In Progress</span>
                    </td>
                    <td className="p-4 align-middle text-slate-600">$18,200</td>
                  </tr>
                  <tr className="border-b border-slate-100 transition-colors hover:bg-slate-50/50">
                    <td className="p-4 align-middle font-medium text-slate-900">Noah Williams</td>
                    <td className="p-4 align-middle text-slate-600">6.0 kW</td>
                    <td className="p-4 align-middle">
                      <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">Permitting</span>
                    </td>
                    <td className="p-4 align-middle text-slate-600">$9,500</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-slate-900">Field Operations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center">
              <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center mr-4">
                <Clock className="w-4 h-4 text-blue-600" />
              </div>
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium leading-none text-slate-900">Site Survey - Davis House</p>
                <p className="text-sm text-slate-500">Today, 2:00 PM</p>
              </div>
            </div>
            <div className="flex items-center">
              <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center mr-4">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium leading-none text-slate-900">Inspection Passed</p>
                <p className="text-sm text-slate-500">Smith Residence</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
