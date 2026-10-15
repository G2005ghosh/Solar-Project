'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wrench, Plus, Trash2 } from 'lucide-react';

interface ServiceTicket {
  id: string;
  category: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
  assignedTech: string;
}

const DEFAULT_REQUESTS: ServiceTicket[] = [
  {
    id: 'SR-2026-03',
    category: 'Inverter Diagnostics',
    description: 'WiFi telemetry disconnected after router restart. Red LED indicator blinks once every 5 seconds.',
    status: 'In Progress',
    priority: 'Medium',
    createdAt: 'Oct 01, 2026',
    assignedTech: 'Aakash Verma',
  },
  {
    id: 'SR-2026-01',
    category: 'Routine AMC Panel Cleaning',
    description: 'Annual Maintenance Contract - bi-monthly dust removal & string voltage check.',
    status: 'Resolved',
    priority: 'Low',
    createdAt: 'Aug 14, 2026',
    assignedTech: 'Rajesh Kumar',
  }
];

export const CustomerServiceRequests = () => {
  const [requests, setRequests] = useState<ServiceTicket[]>(DEFAULT_REQUESTS);
  const [isDbSynced, setIsDbSynced] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadTickets() {
      try {
        const res = await fetch('http://localhost:5000/api/portal/service-tickets');
        if (res.ok) {
          const dbTickets = await res.json();
          if (isMounted && Array.isArray(dbTickets) && dbTickets.length > 0) {
            const mapped = dbTickets.map(t => ({
              id: t.id,
              category: t.category,
              description: t.description,
              status: t.status || 'Under Review',
              priority: t.priority || 'Medium',
              createdAt: t.date_str || (t.created_at ? new Date(t.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : 'Today'),
              assignedTech: t.assigned_tech || 'Rajesh Kumar (Lead Tech)'
            }));
            setRequests(mapped);
            setIsDbSynced(true);
            localStorage.setItem('solarx_service_tickets', JSON.stringify(mapped));
            return;
          }
        }
      } catch (err) {
        console.warn('Backend tickets fetch failed, falling back to local state:', err);
      }

      try {
        const raw = localStorage.getItem('solarx_service_tickets');
        if (raw && isMounted) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setRequests([...parsed, ...DEFAULT_REQUESTS.filter(d => !parsed.some((p: ServiceTicket) => p.id === d.id))]);
            return;
          }
        }
      } catch (err) {
        console.error(err);
      }
      if (isMounted) setRequests(DEFAULT_REQUESTS);
    }

    loadTickets();
    return () => { isMounted = false; };
  }, []);

  const handleDeleteTicket = (id: string) => {
    const updated = requests.filter(r => r.id !== id);
    setRequests(updated);
    try {
      localStorage.setItem('solarx_service_tickets', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Service Requests &amp; Maintenance</h2>
            {isDbSynced && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                PostgreSQL Connected
              </span>
            )}
          </div>
          <p className="text-slate-600 mt-1">Submit warranty tickets, request technician visits, or schedule AMC cleaning.</p>
        </div>
        <Link href="/portal/service-requests/new">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2 shadow-sm rounded-xl">
            <Plus className="w-4 h-4" /> Raise Service Ticket
          </Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {requests.map((r) => (
          <Card key={r.id} className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Wrench className="w-4 h-4" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold text-slate-900">{r.category}</CardTitle>
                  <span className="text-xs text-slate-400 font-mono">{r.id} • Created {r.createdAt}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                  r.status === 'Resolved' 
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}>
                  {r.status}
                </span>
                <button
                  type="button"
                  title="Delete ticket"
                  onClick={() => handleDeleteTicket(r.id)}
                  className="w-7 h-7 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600 my-2">{r.description}</p>
              <div className="flex justify-between items-center text-xs text-slate-500 pt-3 border-t border-slate-100">
                <span>Assigned Technician: <strong className="text-slate-700">{r.assignedTech}</strong></span>
                <span className="capitalize font-medium">Priority: {r.priority}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default CustomerServiceRequests;
