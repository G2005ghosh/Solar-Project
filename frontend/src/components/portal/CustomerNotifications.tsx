'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Bell, CheckCircle2, FileText, AlertCircle } from 'lucide-react';

export const CustomerNotifications = () => {
  const notifications = [
    {
      id: 1,
      title: 'Survey Scheduled for Oct 05',
      time: '2 hours ago',
      unread: true,
      icon: CheckCircle2,
      color: 'text-blue-600 bg-blue-50',
      description: 'Technician Rajesh Kumar will visit Plot 42 between 10:00 AM - 1:00 PM for roof measurements.',
    },
    {
      id: 2,
      title: 'New Official Quote Generated',
      time: 'Yesterday',
      unread: false,
      icon: FileText,
      color: 'text-emerald-600 bg-emerald-50',
      description: 'Your engineered proposal QTN-2026-081 is ready with approved government subsidy deduction.',
    },
    {
      id: 3,
      title: 'System Generation Alert',
      time: '3 days ago',
      unread: false,
      icon: AlertCircle,
      color: 'text-amber-600 bg-amber-50',
      description: 'Peak sunlight reached! Your system produced 28.4 kWh today, offsetting 100% of grid load.',
    }
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Notifications</h2>
        <p className="text-slate-600 mt-1">Real-time alerts, project stage updates, and system diagnostics.</p>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => {
          const Icon = n.icon;
          return (
            <Card key={n.id} className={`border-slate-200 transition-all ${n.unread ? 'bg-blue-50/40 border-blue-200' : 'bg-white'}`}>
              <CardContent className="p-4 flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${n.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-900">{n.title}</h4>
                    <span className="text-xs text-slate-400">{n.time}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{n.description}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default CustomerNotifications;
