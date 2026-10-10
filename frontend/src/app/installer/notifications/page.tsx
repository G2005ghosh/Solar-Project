"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, BriefcaseBusiness, CheckCircle2, MapPin, Zap, Clock, Trash2, Check } from "lucide-react";
import Link from "next/link";

interface Notification {
  id: string;
  type: "assignment" | "update" | "alert";
  title: string;
  body: string;
  time: string;
  read: boolean;
  link?: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    // Load persisted read/deleted state from localStorage
    const savedState: Record<string, { read: boolean; deleted: boolean }> = JSON.parse(
      localStorage.getItem("solarx_notif_state") || "{}"
    );

    // Build dynamic notifications from localStorage
    const built: Notification[] = [];

    const savedTeam = localStorage.getItem("solarx_field_team");
    if (savedTeam) {
      const team = JSON.parse(savedTeam);
      const me = team[0]; // simulated logged-in user

      if (me?.assignedProjectId) {
        const savedProjects = localStorage.getItem("solarx_projects");
        if (savedProjects) {
          const projects = JSON.parse(savedProjects);
          const project = projects.find((p: { id: string; name: string; size: string; type: string; address: string }) => p.id === me.assignedProjectId);
          if (project) {
            built.push({
              id: `assign-${project.id}`,
              type: "assignment",
              title: "New Project Assigned",
              body: `You have been dispatched to "${project.name}" (${project.size} · ${project.type}). Site: ${project.address}.`,
              time: "Just now",
              read: false,
              link: "/installer/jobs"
            });
          }
        }
      }

      if (me?.task) {
        built.push({
          id: `task-${me.id}`,
          type: "update",
          title: "Task Updated",
          body: me.task,
          time: "Today",
          read: false,
        });
      }
    }

    // Static informational notifications
    built.push(
      {
        id: "static-1",
        type: "alert",
        title: "Safety Reminder",
        body: "Ensure all rooftop PPE (harness, helmet) is in place before beginning installation.",
        time: "Yesterday",
        read: true,
      },
      {
        id: "static-2",
        type: "update",
        title: "Schedule Updated",
        body: "Your upcoming site survey has been moved to Thursday 10:00 AM.",
        time: "2 days ago",
        read: true,
      }
    );

    // Apply persisted read/deleted state — filter out deleted, apply read flag
    const merged = built
      .filter(n => !savedState[n.id]?.deleted)
      .map(n => ({
        ...n,
        read: savedState[n.id]?.read ?? n.read,
      }));

    setTimeout(() => {
      setNotifications(merged);
    }, 0);
  }, []);

  const saveState = (updated: Notification[]) => {
    // Persist the current read/deleted state keyed by notification ID
    const existing: Record<string, { read: boolean; deleted: boolean }> = JSON.parse(
      localStorage.getItem("solarx_notif_state") || "{}"
    );
    updated.forEach(n => {
      existing[n.id] = { read: n.read, deleted: false };
    });
    localStorage.setItem("solarx_notif_state", JSON.stringify(existing));
  };

  const markAllRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    saveState(updated);
  };

  const markRead = (id: string) => {
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    setNotifications(updated);
    saveState(updated);
  };

  const deleteNotif = (id: string) => {
    // Mark as deleted in persisted state
    const existing: Record<string, { read: boolean; deleted: boolean }> = JSON.parse(
      localStorage.getItem("solarx_notif_state") || "{}"
    );
    existing[id] = { read: true, deleted: true };
    localStorage.setItem("solarx_notif_state", JSON.stringify(existing));
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const iconMap = {
    assignment: { icon: BriefcaseBusiness, bg: "bg-blue-100 dark:bg-blue-900/40", color: "text-blue-600" },
    update: { icon: Zap, bg: "bg-indigo-100 dark:bg-indigo-900/40", color: "text-indigo-600" },
    alert: { icon: Bell, bg: "bg-amber-100 dark:bg-amber-900/40", color: "text-amber-600" },
  };

  return (
    <div className="max-w-2xl mx-auto pb-24 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-end justify-between"
      >
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            Notifications
            {unreadCount > 0 && (
              <span className="text-sm font-bold bg-blue-600 text-white px-2.5 py-1 rounded-full">
                {unreadCount} new
              </span>
            )}
          </h1>
          <p className="text-slate-500 mt-1">Dispatch alerts and project updates</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
          >
            <Check className="w-4 h-4" /> Mark all read
          </button>
        )}
      </motion.div>

      {/* Notifications List */}
      <AnimatePresence>
        {notifications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <CheckCircle2 className="w-16 h-16 text-slate-200 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-500">All caught up!</h3>
            <p className="text-slate-400 text-sm mt-1">No notifications right now.</p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif, i) => {
              const { icon: Icon, bg, color } = iconMap[notif.type];
              return (
                <motion.div
                  key={notif.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -40, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.06 }}
                  className={`relative flex items-start gap-4 p-5 rounded-2xl border transition-all ${
                    notif.read
                      ? "bg-white border-slate-200 shadow-sm"
                      : "bg-blue-50/60 border-blue-200 shadow-md"
                  }`}
                >
                  {/* Unread dot */}
                  {!notif.read && (
                    <span className="absolute top-4 right-4 w-2.5 h-2.5 rounded-full bg-blue-500 ring-2 ring-white" />
                  )}

                  {/* Icon */}
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${bg}`}>
                    <Icon className={`w-5 h-5 ${color}`} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900">{notif.title}</p>
                    <p className="text-sm text-slate-500 mt-0.5 leading-relaxed">{notif.body}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <span className="flex items-center gap-1 text-xs text-slate-400 font-medium">
                        <Clock className="w-3.5 h-3.5" /> {notif.time}
                      </span>
                      {notif.link && (
                        <Link
                          href={notif.link}
                          onClick={() => markRead(notif.id)}
                          className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1"
                        >
                          <MapPin className="w-3.5 h-3.5" /> View Job →
                        </Link>
                      )}
                      {!notif.read && (
                        <button
                          onClick={() => markRead(notif.id)}
                          className="text-xs font-semibold text-slate-400 hover:text-slate-700 transition-colors"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Delete */}
                  <button
                    onClick={() => deleteNotif(notif.id)}
                    className="shrink-0 p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
