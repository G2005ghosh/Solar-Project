"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type?: "info" | "success" | "warning" | "alert" | string;
  is_read?: boolean;
  isRead?: boolean;
  created_at?: string;
  createdAt?: string;
  link?: string;
}

export function useNotifications(autoFetch = true) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.get<NotificationItem[]>("/portal/notifications");
      setNotifications(data);
      return data;
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Network error";
      console.warn("Backend notifications endpoint unreachable, checking local notifications:", errorMsg);
      const saved = sessionStorage.getItem("apnasolar_notifications");
      if (saved) {
        const parsed: NotificationItem[] = JSON.parse(saved);
        setNotifications(parsed);
        return parsed;
      }
      setError(errorMsg);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const markAsRead = useCallback(async (id: string) => {
    try {
      await api.patch(`/portal/notifications/${id}/read`, {}).catch(() => {
        // Fallback for offline mode
      });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true, isRead: true } : n));
      return true;
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Failed to update notification";
      setError(errorMsg);
      return false;
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true, isRead: true })));
      // Also update local cache
      const saved = sessionStorage.getItem("apnasolar_notifications");
      if (saved) {
        const list: NotificationItem[] = JSON.parse(saved);
        const updated = list.map(n => ({ ...n, is_read: true, isRead: true }));
        sessionStorage.setItem("apnasolar_notifications", JSON.stringify(updated));
      }
      return true;
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Failed to mark all as read";
      setError(errorMsg);
      return false;
    }
  }, []);

  const addNotification = useCallback((item: Omit<NotificationItem, "id" | "created_at" | "createdAt">) => {
    const newItem: NotificationItem = {
      ...item,
      id: `NOTIF-${Date.now()}`,
      created_at: new Date().toISOString(),
      is_read: false,
    };
    setNotifications(prev => [newItem, ...prev]);

    // Save to sessionStorage
    const saved = sessionStorage.getItem("apnasolar_notifications");
    const list: NotificationItem[] = saved ? JSON.parse(saved) : [];
    sessionStorage.setItem("apnasolar_notifications", JSON.stringify([newItem, ...list]));
  }, []);

  useEffect(() => {
    if (autoFetch) {
      Promise.resolve().then(() => {
        fetchNotifications();
      });
    }
  }, [autoFetch, fetchNotifications]);

  const unreadCount = notifications.filter(n => !n.is_read && !n.isRead).length;

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    addNotification,
  };
}