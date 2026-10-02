import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Calendar, CheckSquare, Plus, Clock } from "lucide-react";

export default function ProjectsPage() {
  const projects = [
    { name: "Smith Residence", size: "8.4 kW", type: "Residential", address: "123 Sunny Lane, Austin, TX", status: "Installation", progress: 65, daysLeft: 2 },
    { name: "TechCorp HQ", size: "150 kW", type: "Commercial", address: "800 Innovation Dr, Austin, TX", status: "Permitting", progress: 30, daysLeft: 14 },
    { name: "Johnson Farm", size: "24 kW", type: "Agricultural", address: "45 County Rd, Bastrop, TX", status: "Site Survey", progress: 10, daysLeft: 5 },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Active Projects</h1>
          <p className="text-slate-500 mt-1">Track and manage ongoing solar installations.</p>
        </div>
        <Button className="bg-[#2563eb] text-white hover:bg-blue-700 shadow-sm gap-2 rounded-lg">
          <Plus className="w-4 h-4" /> New Project
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {projects.map((p, i) => (
          <Card key={i} className="bg-white border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardContent className="p-6 flex flex-col h-full">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg text-slate-900">{p.name}</h3>
                  <div className="flex items-center gap-1 mt-1 text-xs font-medium text-slate-500">
                    <span className="bg-slate-100 px-2 py-0.5 rounded-md">{p.size}</span>
                    <span className="bg-slate-100 px-2 py-0.5 rounded-md">{p.type}</span>
                  </div>
                </div>
                <button className="text-slate-400 hover:text-slate-700"><CheckSquare className="w-5 h-5" /></button>
              </div>

              <div className="space-y-2 mb-6">
                <div className="flex items-center text-sm text-slate-600">
                  <MapPin className="w-4 h-4 mr-2 text-slate-400" /> {p.address}
                </div>
                <div className="flex items-center text-sm text-slate-600">
                  <Clock className="w-4 h-4 mr-2 text-slate-400" /> Est. completion in {p.daysLeft} days
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-slate-100">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-semibold text-slate-900 uppercase tracking-wider">{p.status}</span>
                  <span className="text-xs font-medium text-blue-600">{p.progress}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${p.progress}%` }} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
