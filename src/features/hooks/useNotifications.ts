"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  deleteNotification,
  getNotificationPreferences,
  updateNotificationPreferences,
} from "@/src/services/notificationsService";
import type { Notification, NotificationPreferences } from "@/src/types/notifications";
import { ApiError, clearAuthToken } from "@/src/lib/api/client";

interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  page: number;
  total: number;
  refetch: () => void;

  // Preferences
  preferences: NotificationPreferences | null;
  isPreferencesLoading: boolean;
  preferencesError: string | null;
  isUpdatingPreferences: boolean;
  updatePreferencesError: string | null;
  fetchPreferences: () => void;
  updatePrefs: (prefs: Partial<NotificationPreferences>) => Promise<boolean>;

  // Operations
  markAllAsRead: () => Promise<boolean>;
  markAsRead: (id: string) => Promise<boolean>;
  deleteNotif: (id: string) => Promise<boolean>;
}

export function useNotifications(poll = true): UseNotificationsReturn {
  const router = useRouter();
  
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [reloadToken, setReloadToken] = useState(0);

  // Preferences states
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [isPreferencesLoading, setIsPreferencesLoading] = useState(false);
  const [preferencesError, setPreferencesError] = useState<string | null>(null);
  const [isUpdatingPreferences, setIsUpdatingPreferences] = useState(false);
  const [updatePreferencesError, setUpdatePreferencesError] = useState<string | null>(null);

  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const handleApiError = useCallback((err: unknown, fallbackMessage: string) => {
    if (err instanceof ApiError && err.status === 401) {
      clearAuthToken();
      router.push("/login");
      return null;
    }
    return err instanceof Error ? err.message : fallbackMessage;
  }, [router]);

  // Fetch notifications list
  const fetchNotificationsList = useCallback(async (pageNum: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await getNotifications(pageNum);
      
      let list: Notification[] = [];
      let totalCount = 0;
      
      if (Array.isArray(res.data)) {
        list = res.data;
        totalCount = res.data.length;
      } else if (res.data) {
        list = res.data.notifications || [];
        totalCount = res.data.total ?? list.length;
      }
      
      // Normalize any snake_case keys in notifications to camelCase just in case
      const normalizedList = list.map((notif: any) => ({
        id: notif.id || notif._id,
        title: notif.title || "",
        body: notif.body || notif.message || notif.content || "",
        isRead: notif.isRead !== undefined ? notif.isRead : (notif.is_read ?? false),
        type: notif.type || "SYSTEM",
        createdAt: notif.createdAt || notif.created_at || new Date().toISOString(),
      }));

      setNotifications(normalizedList);
      setTotal(totalCount);
      setPage(pageNum);
    } catch (err) {
      const msg = handleApiError(err, "Failed to load notifications.");
      if (msg) setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [handleApiError]);

  // Fetch unread count strictly
  const fetchUnreadCountOnly = useCallback(async () => {
    try {
      const res = await getNotifications(1, "false");
      let count = 0;
      if (Array.isArray(res.data)) {
        count = res.data.length;
      } else if (res.data) {
        count = res.data.total ?? res.data.notifications?.length ?? 0;
      }
      setUnreadCount(count);
    } catch (err) {
      // Quiet fail for background polling
      if (err instanceof ApiError && err.status === 401) {
        clearAuthToken();
        router.push("/login");
      }
    }
  }, [router]);

  // Fetch preferences
  const fetchPrefs = useCallback(async () => {
    setIsPreferencesLoading(true);
    setPreferencesError(null);
    try {
      const prefs = await getNotificationPreferences();
      setPreferences(prefs);
    } catch (err) {
      const msg = handleApiError(err, "Failed to load notification preferences.");
      if (msg) setPreferencesError(msg);
    } finally {
      setIsPreferencesLoading(false);
    }
  }, [handleApiError]);

  // Update preferences
  const updatePrefs = useCallback(async (newPrefs: Partial<NotificationPreferences>): Promise<boolean> => {
    setIsUpdatingPreferences(true);
    setUpdatePreferencesError(null);
    try {
      await updateNotificationPreferences(newPrefs);
      // Optimistic or refetch update
      setPreferences((prev) => (prev ? { ...prev, ...newPrefs } : null));
      return true;
    } catch (err) {
      const msg = handleApiError(err, "Failed to update notification preferences.");
      if (msg) setUpdatePreferencesError(msg);
      return false;
    } finally {
      setIsUpdatingPreferences(false);
    }
  }, [handleApiError]);

  // Mark all as read
  const markAllAsRead = useCallback(async (): Promise<boolean> => {
    try {
      await markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      return true;
    } catch (err) {
      handleApiError(err, "Failed to mark notifications as read.");
      return false;
    }
  }, [handleApiError]);

  // Mark single as read
  const markAsRead = useCallback(async (id: string): Promise<boolean> => {
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      return true;
    } catch (err) {
      handleApiError(err, "Failed to mark notification as read.");
      return false;
    }
  }, [handleApiError]);

  // Delete notification
  const deleteNotif = useCallback(async (id: string): Promise<boolean> => {
    try {
      await deleteNotification(id);
      const isUnread = notifications.find((n) => n.id === id)?.isRead === false;
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (isUnread) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
      return true;
    } catch (err) {
      handleApiError(err, "Failed to delete notification.");
      return false;
    }
  }, [notifications, handleApiError]);

  // Initial load list and unread count
  useEffect(() => {
    fetchNotificationsList(1);
    fetchUnreadCountOnly();
  }, [reloadToken, fetchNotificationsList, fetchUnreadCountOnly]);

  // Polling for unread count
  useEffect(() => {
    if (!poll) return;
    
    // Poll every 10 seconds
    pollIntervalRef.current = setInterval(fetchUnreadCountOnly, 10000);
    
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [poll, fetchUnreadCountOnly]);

  const refetch = useCallback(() => {
    setReloadToken((t) => t + 1);
  }, []);

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    page,
    total,
    refetch,

    // Preferences
    preferences,
    isPreferencesLoading,
    preferencesError,
    isUpdatingPreferences,
    updatePreferencesError,
    fetchPreferences: fetchPrefs,
    updatePrefs,

    // Operations
    markAllAsRead,
    markAsRead,
    deleteNotif,
  };
}
