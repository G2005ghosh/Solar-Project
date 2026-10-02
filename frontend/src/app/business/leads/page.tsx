import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, Plus, MoreHorizontal } from "lucide-react";

export default function LeadsPage() {
  const leads = [
    { id: "L-1029", name: "Sarah Connor", email: "sarah.c@example.com", phone: "(555) 123-4567", status: "New", source: "Website", date: "Oct 1, 2026" },
    { id: "L-1028", name: "John Smith", email: "john.smith@example.com", phone: "(555) 987-6543", status: "Contacted", source: "Referral", date: "Sep 29, 2026" },
    { id: "L-1027", name: "Emma Watson", email: "emma.w@example.com", phone: "(555) 456-7890", status: "Qualified", source: "Google Ads", date: "Sep 28, 2026" },
    { id: "L-1026", name: "Michael Scott", email: "m.scott@example.com", phone: "(555) 222-3333", status: "Lost", source: "Website", date: "Sep 25, 2026" },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Leads & Customers</h1>
          <p className="text-slate-500 mt-1">Manage your incoming leads and customer relationships.</p>
        </div>
        <Button className="bg-[#2563eb] text-white hover:bg-blue-700 shadow-sm gap-2 rounded-lg">
          <Plus className="w-4 h-4" /> Add Lead
        </Button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="relative w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input placeholder="Search leads..." className="pl-9 bg-white border-slate-200 h-9" />
          </div>
          <Button variant="outline" className="gap-2 text-slate-600 border-slate-200 h-9 bg-white">
            <Filter className="w-4 h-4" /> Filters
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50/80 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-medium">Lead Name</th>
                <th className="px-6 py-4 font-medium">Contact Info</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Source</th>
                <th className="px-6 py-4 font-medium">Date Added</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-900">{lead.name}</span>
                      <span className="text-xs text-slate-400">{lead.id}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-slate-700">{lead.email}</span>
                      <span className="text-xs text-slate-500">{lead.phone}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                      lead.status === 'New' ? 'bg-blue-50 text-blue-700 ring-blue-700/10' :
                      lead.status === 'Qualified' ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' :
                      lead.status === 'Lost' ? 'bg-red-50 text-red-700 ring-red-600/10' :
                      'bg-amber-50 text-amber-700 ring-amber-600/20'
                    }`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{lead.source}</td>
                  <td className="px-6 py-4 text-slate-600">{lead.date}</td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-slate-400 hover:text-slate-700 transition-colors p-1 rounded-md hover:bg-slate-100 opacity-0 group-hover:opacity-100">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-slate-100 text-xs text-slate-500 flex justify-between items-center bg-slate-50/30">
          Showing 1 to 4 of 24 entries
          <div className="flex gap-1">
            <Button variant="outline" size="sm" className="h-7 text-xs bg-white" disabled>Previous</Button>
            <Button variant="outline" size="sm" className="h-7 text-xs bg-white">Next</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
