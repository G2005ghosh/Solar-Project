'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PenTool, Plus, ArrowRight, Eye, Sparkles, Trash2, MapPin, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';

interface SiteDesignItem {
  id: string;
  name: string;
  location_title?: string;
  address?: string;
  panels_count: number;
  capacity_kw: number;
  updated_at?: string;
  created_at?: string;
}

export const CustomerSiteDesigner = () => {
  const [drafts, setDrafts] = useState<SiteDesignItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDrafts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get<SiteDesignItem[]>('/portal/designs');
      if (Array.isArray(res)) {
        setDrafts(res);
        sessionStorage.setItem('apnasolar_saved_designs', JSON.stringify(res));
      } else {
        // Check sessionStorage fallback
        const localRaw = sessionStorage.getItem('apnasolar_saved_designs');
        if (localRaw) {
          try {
            setDrafts(JSON.parse(localRaw));
          } catch {
            setDrafts([]);
          }
        } else {
          setDrafts([]);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch designs from API, reading session storage:', err);
      const localRaw = sessionStorage.getItem('apnasolar_saved_designs');
      if (localRaw) {
        try {
          setDrafts(JSON.parse(localRaw));
        } catch {
          setDrafts([]);
        }
      } else {
        setDrafts([]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDrafts();

    const handleStorageChange = () => {
      fetchDrafts();
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [fetchDrafts]);

  const handleDeleteDraft = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this saved design?')) return;

    try {
      await api.delete(`/portal/designs/${id}`);
    } catch (err) {
      console.warn('Error deleting design via API:', err);
    }

    // Update local state and sessionStorage
    const updated = drafts.filter(d => d.id !== id);
    setDrafts(updated);
    sessionStorage.setItem('apnasolar_saved_designs', JSON.stringify(updated));
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Recently';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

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
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Your Saved Design Drafts</h3>
          {drafts.length > 0 && (
            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
              {drafts.length} {drafts.length === 1 ? 'Design' : 'Designs'}
            </span>
          )}
        </div>

        {loading ? (
          <div className="p-8 text-center bg-white border border-slate-200 rounded-2xl">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
            <p className="text-sm text-slate-500">Loading your saved designs...</p>
          </div>
        ) : drafts.length === 0 ? (
          <div className="p-10 text-center bg-white border border-dashed border-slate-300 rounded-2xl">
            <PenTool className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h4 className="text-base font-bold text-slate-800">No saved designs yet</h4>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Launch the Designer Studio to draw your rooftop, position obstacles, and generate your first solar layout.
            </p>
            <Link href="/portal/site-designer/new">
              <Button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold">
                <Plus className="w-3.5 h-3.5 mr-1.5" /> Create First Design
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {drafts.map((draft) => (
              <Card key={draft.id} className="bg-white border-slate-200 hover:border-blue-400 transition-all shadow-sm">
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <div className="space-y-0.5">
                    <CardTitle className="text-base font-bold text-slate-900">{draft.name}</CardTitle>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                      <span>{draft.id}</span>
                      <span>•</span>
                      <span>{formatDate(draft.updated_at || draft.created_at)}</span>
                    </div>
                    {draft.location_title && (
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 pt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span className="truncate max-w-[240px]">{draft.location_title}</span>
                      </div>
                    )}
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <PenTool className="w-4 h-4" />
                  </div>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="flex items-center justify-between text-sm py-2 border-y border-slate-100 my-2">
                    <span className="text-slate-600 font-medium">
                      Panels: <strong className="text-slate-900">{draft.panels_count}</strong>
                    </span>
                    <span className="text-slate-600 font-medium">
                      Capacity: <strong className="text-blue-600">{Number(draft.capacity_kw).toFixed(1)} kWp</strong>
                    </span>
                  </div>
                  <div className="flex justify-end items-center gap-2 mt-3">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={(e) => handleDeleteDraft(draft.id, e)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 px-2.5 rounded-lg"
                      title="Delete design"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                    <Link href={`/portal/site-designer/${draft.id}`}>
                      <Button variant="outline" size="sm" className="gap-1.5 text-blue-600 border-blue-200 hover:bg-blue-50 rounded-lg">
                        <Eye className="w-3.5 h-3.5" /> Edit / Resume
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerSiteDesigner;
