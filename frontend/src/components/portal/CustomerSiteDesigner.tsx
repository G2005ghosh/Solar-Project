'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PenTool, Plus, ArrowRight, Eye, Sparkles } from 'lucide-react';
import { useDesignerStore } from '@/store/designerStore';

export const CustomerSiteDesigner = () => {
  const { design, calculations } = useDesignerStore();

  const savedDrafts = [
    {
      id: 'DRAFT-01',
      name: 'South Roof Array with High Tilt',
      updatedAt: 'Today at 09:30 AM',
      panels: 12,
      capacity: '6.0 kWp',
    },
    {
      id: 'DRAFT-02',
      name: 'East-West Split Layout',
      updatedAt: '2 days ago',
      panels: 14,
      capacity: '7.0 kWp',
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Rooftop Site Designer</h2>
          <p className="text-slate-600 mt-1">Design your own solar system, adjust panel layouts, and calculate real-time savings.</p>
        </div>
        <Link href="/portal/site-designer/new">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2 shadow-sm rounded-xl">
            <Plus className="w-4 h-4" /> Start New Design
          </Button>
        </Link>
      </div>

      {/* Quick Launch Banner */}
      <div className="p-6 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5" /> Stage A: Interactive 2D/3D Engine
          </div>
          <h3 className="text-2xl font-bold tracking-tight">Self-Design Your Solar System</h3>
          <p className="text-blue-100 text-sm leading-relaxed">
            Enter your address, set obstacle boundaries (tanks, stairs), and let our layout algorithm optimize panel placements with sun shading analysis.
          </p>
        </div>
        <Link href="/portal/site-designer/new">
          <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50 font-bold shadow-lg rounded-xl">
            Open Designer Studio <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </div>

      {/* Saved Drafts */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900">Your Saved Design Drafts</h3>
        <div className="grid md:grid-cols-2 gap-4">
          {savedDrafts.map((draft) => (
            <Card key={draft.id} className="bg-white border-slate-200 hover:border-blue-400 transition-all shadow-sm">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900">{draft.name}</CardTitle>
                  <span className="text-xs text-slate-500 font-mono">{draft.id} • {draft.updatedAt}</span>
                </div>
                <PenTool className="w-5 h-5 text-blue-600" />
              </CardHeader>
              <CardContent className="pt-2">
                <div className="flex items-center justify-between text-sm py-2 border-y border-slate-100 my-2">
                  <span className="text-slate-600 font-medium">Panels: <strong className="text-slate-900">{draft.panels}</strong></span>
                  <span className="text-slate-600 font-medium">Capacity: <strong className="text-blue-600">{draft.capacity}</strong></span>
                </div>
                <div className="flex justify-end gap-2 mt-3">
                  <Link href={`/portal/site-designer/${draft.id}`}>
                    <Button variant="outline" size="sm" className="gap-1.5 text-blue-600 border-blue-200 hover:bg-blue-50">
                      <Eye className="w-3.5 h-3.5" /> Edit / Resume
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CustomerSiteDesigner;
