'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle2, 
  AlertCircle, 
  Wrench, 
  CreditCard, 
  Trash2, 
  CheckCheck,
  ArrowRight,
  BellRing
} from 'lucide-react';

interface NotificationItem {
  id: string;
  title: string;
  time: string;
  unread: boolean;
  type: 'project' | 'quote' | 'service' | 'system';
  description: string;
  link?: string;
  actionLabel?: string;
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Survey Scheduled for Oct 05',
    time: '2 hours ago',
    unread: true,
    type: 'project',
    description: 'Technician Rajesh Kumar will visit Plot 42 between 10:00 AM - 1:00 PM for roof measurements.',
    link: '/portal/projects',
    actionLabel: 'View Schedule',
  },
  {
    id: 'notif-2',
    title: 'New Official Quote Generated',
    time: 'Yesterday',
    unread: false,
    type: 'quote',
    description: 'Your engineered proposal QTN-2026-081 is ready with approved government subsidy deduction.',
    link: '/portal/quotations',
    actionLabel: 'Review Proposal',
  },
  {
    id: 'notif-3',
    title: 'System Generation Alert',
    time: '3 days ago',
    unread: false,
    type: 'system',
    description: 'Peak sunlight reached! Your system produced 28.4 kWh today, offsetting 100% of grid load.',
    link: '/portal/monitoring',
    actionLabel: 'Check Telemetry',
  }
];

export const CustomerNotifications = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEFAULT_NOTIFICATIONS);
  const [filter, setFilter] = useState<'all' | 'unread' | 'project' | 'quote' | 'service'>('all');

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const generatedNotifs: NotificationItem[] = [];

        // 1. Read quotations for recent proposals
        const rawQuotes = localStorage.getItem('solarx_quotations');
        if (rawQuotes) {
          const quotes = JSON.parse(rawQuotes);
          quotes.slice(0, 2).forEach((q: { id: string; project: string; advancePaid?: boolean; date?: string }) => {
            if (q.advancePaid) {
              generatedNotifs.push({
                id: `notif-adv-${q.id}`,
                title: `Advance Paid for ${q.id}`,
                time: q.date || 'Recent',
                unread: true,
                type: 'quote',
                description: `20% advance received for ${q.project}. Site engineering team dispatched.`,
                link: '/portal/projects',
                actionLabel: 'Track Project',
              });
            } else {
              generatedNotifs.push({
                id: `notif-quote-${q.id}`,
                title: `Official Quote ${q.id} Ready`,
                time: q.date || 'Recent',
                unread: true,
                type: 'quote',
                description: `Proposal for ${q.project} has been prepared with full Bill of Materials (BOM).`,
                link: '/portal/quotations',
                actionLabel: 'Review Quote',
              });
            }
          });
        }

        // 2. Read service requests
        const rawServices = localStorage.getItem('solarx_service_tickets');
        if (rawServices) {
          const services = JSON.parse(rawServices);
          services.slice(0, 2).forEach((s: { id: string; category: string; createdAt?: string; status?: string; assignedTech?: string }) => {
            generatedNotifs.push({
              id: `notif-srv-${s.id}`,
              title: `Service Ticket ${s.id} Logged`,
              time: s.createdAt || 'Recent',
              unread: true,
              type: 'service',
              description: `${s.category} assigned to technician ${s.assignedTech || 'Rajesh Kumar'}. Status: ${s.status || 'In Progress'}.`,
              link: '/portal/service-requests',
              actionLabel: 'View Ticket',
            });
          });
        }

        // 3. Read active projects
        const rawProjects = localStorage.getItem('solarx_projects');
        if (rawProjects) {
          const prjs = JSON.parse(rawProjects);
          prjs.slice(0, 2).forEach((p: { id: string; title: string; submittedDate?: string; status?: string }) => {
            generatedNotifs.push({
              id: `notif-prj-${p.id}`,
              title: `Milestone: ${p.id} Active`,
              time: p.submittedDate || 'Recent',
              unread: false,
              type: 'project',
              description: `${p.title} has entered stage: ${p.status || 'SURVEY_SCHEDULED'}.`,
              link: `/portal/projects/${p.id}`,
              actionLabel: 'Open Project',
            });
          });
        }

        // Merge with defaults avoiding duplicate IDs
        const combined = [...generatedNotifs, ...DEFAULT_NOTIFICATIONS.filter(d => !generatedNotifs.some(g => g.id === d.id))];
        setNotifications(combined);
      } catch (err) {
        console.error(err);
        setNotifications(DEFAULT_NOTIFICATIONS);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const toggleRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: !n.unread } : n));
  };

  const deleteNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const filtered = notifications.filter(n => {
    if (filter === 'unread') return n.unread;
    if (filter === 'project') return n.type === 'project';
    if (filter === 'quote') return n.type === 'quote';
    if (filter === 'service') return n.type === 'service';
    return true;
  });

  const unreadCount = notifications.filter(n => n.unread).length;

  const getIconAndStyle = (type: NotificationItem['type']) => {
    switch (type) {
      case 'project':
        return { icon: CheckCircle2, bg: 'bg-blue-50 text-blue-600 border border-blue-200/60' };
      case 'quote':
        return { icon: CreditCard, bg: 'bg-emerald-50 text-emerald-600 border border-emerald-200/60' };
      case 'service':
        return { icon: Wrench, bg: 'bg-amber-50 text-amber-600 border border-amber-200/60' };
      default:
        return { icon: AlertCircle, bg: 'bg-indigo-50 text-indigo-600 border border-indigo-200/60' };
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      {/* Modern Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
              Live Operations Feed
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Notifications</h1>
          <p className="text-slate-500 text-sm mt-1">Real-time alerts, project stage updates, and system diagnostics.</p>
        </div>

        <div className="flex items-center gap-2.5">
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={markAllAsRead}
              className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5 text-xs font-semibold h-9"
            >
              <CheckCheck className="w-3.5 h-3.5 text-blue-600" /> Mark all read
            </Button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap ${
            filter === 'all'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('unread')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap ${
            filter === 'unread'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
          }`}
        >
          Unread ({unreadCount})
        </button>
        <button
          type="button"
          onClick={() => setFilter('project')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap ${
            filter === 'project'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
          }`}
        >
          Projects
        </button>
        <button
          type="button"
          onClick={() => setFilter('quote')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap ${
            filter === 'quote'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
          }`}
        >
          Quotations
        </button>
        <button
          type="button"
          onClick={() => setFilter('service')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap ${
            filter === 'service'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
          }`}
        >
          Service Tickets
        </button>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-400 space-y-2">
            <BellRing className="w-8 h-8 mx-auto text-slate-300" />
            <p className="font-semibold text-slate-600 text-sm">No notifications found</p>
            <p className="text-xs text-slate-400">All your active project alerts and updates will appear here.</p>
          </div>
        ) : (
          filtered.map((n) => {
            const { icon: Icon, bg } = getIconAndStyle(n.type);
            return (
              <Card
                key={n.id}
                onClick={() => toggleRead(n.id)}
                className={`group cursor-pointer rounded-2xl border transition-all duration-200 hover:shadow-md ${
                  n.unread
                    ? 'bg-white border-blue-200/90 shadow-sm ring-1 ring-blue-500/10'
                    : 'bg-slate-50/60 border-slate-200/80 hover:bg-white'
                }`}
              >
                <CardContent className="p-4 sm:p-5 flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${bg}`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h4 className={`text-sm font-bold truncate ${n.unread ? 'text-slate-900' : 'text-slate-700'}`}>
                          {n.title}
                        </h4>
                        {n.unread && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                        )}
                      </div>
                      <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">{n.time}</span>
                    </div>

                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.description}</p>

                    <div className="flex items-center justify-between gap-4 mt-3 pt-2.5 border-t border-slate-100">
                      {n.link ? (
                        <Link
                          href={n.link}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
                        >
                          {n.actionLabel || 'View Details'} <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      ) : <div />}

                      <button
                        type="button"
                        title="Dismiss notification"
                        onClick={(e) => deleteNotification(n.id, e)}
                        className="text-slate-300 hover:text-red-500 p-1 rounded-md hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

export default CustomerNotifications;

