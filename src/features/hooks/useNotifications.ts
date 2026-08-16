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
import { notifyNotificationsChanged, onNotificationsChanged } from "@/src/lib/notificationsSync";
import { notifyBrokerStatusChanged } from "@/src/lib/brokerStatusSync";

const BROKER_STATUS_NOTIFICATION_TYPES = new Set(["BROKER_APPROVED", "BROKER_REJECTED"]);

// This backend is not consistent about list shapes across endpoints
// (confirmed elsewhere in this app: some return a bare array, others
// double-nest under `data.data`, others use a named key) — unwrap every
// shape already seen instead of assuming one, since assuming wrong silently
// produces an empty list rather than an error. Shared by both the full list
// fetch and the unread-count-only fetch so they can't disagree.
function extractNotificationsList(rawData: unknown): { list: Notification[]; total: number } {
  if (Array.isArray(rawData)) {
    return { list: rawData as Notification[], total: rawData.length };
  }
  if (rawData && typeof rawData === "object") {
    const obj = rawData as Record<string, unknown>;
    const candidate = obj.notifications ?? obj.data ?? obj.items ?? [];
    const list = Array.isArray(candidate) ? (candidate as Notification[]) : [];
    const total = typeof obj.total === "number" ? obj.total : list.length;
    return { list, total };
  }
  return { list: [], total: 0 };
}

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
  const notifiedBrokerStatusIdsRef = useRef<Set<string>>(new Set());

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
      const { list, total: totalCount } = extractNotificationsList(res.data);

      // Normalize any snake_case keys in notifications to camelCase just in case
      const normalizedList = list.map((notif: any) => ({
        id: notif.id || notif._id,
        title: notif.title || "",
        body: notif.body || notif.message || notif.content || "",
        isRead: notif.isRead !== undefined ? notif.isRead : (notif.is_read ?? false),
        type: notif.type || "SYSTEM",
        createdAt: notif.createdAt || notif.created_at || new Date().toISOString(),
        // metadata isn't exempt from this backend's snake_case habit (every
        // other service in this app maps booking_id/property_id -> bookingId/
        // propertyId — see bookingService.ts, reviews.ts, broker.ts) — without
        // this, useOpenNotification's `metadata?.bookingId` read is always
        // undefined against a real payload and the click handler silently no-ops.
        metadata: notif.metadata
          ? {
              ...notif.metadata,
              bookingId: notif.metadata.bookingId ?? notif.metadata.booking_id ?? undefined,
              propertyId: notif.metadata.propertyId ?? notif.metadata.property_id ?? undefined,
            }
          : undefined,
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
      const { list, total: count } = extractNotificationsList(res.data);
      setUnreadCount(count);

      // The unread list this call already fetches (but previously discarded
      // beyond its `total`) is also the only signal that a broker's
      // application was just approved/rejected while they're sitting on a
      // page other than the notifications list — e.g. the referral-link
      // screen. Fire once per notification id so ReferralCodeBar can refetch
      // immediately instead of requiring a manual reload, without polling
      // any new endpoint or changing what this call fetches.
      const hasNewBrokerStatusNotification = list.some((notif: any) => {
        const type = notif?.type;
        const id = notif?.id || notif?._id;
        if (!id || !BROKER_STATUS_NOTIFICATION_TYPES.has(type)) return false;
        if (notifiedBrokerStatusIdsRef.current.has(id)) return false;
        notifiedBrokerStatusIdsRef.current.add(id);
        return true;
      });
      if (hasNewBrokerStatusNotification) {
        notifyBrokerStatusChanged();
      }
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
      notifyNotificationsChanged();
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
      notifyNotificationsChanged();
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
      notifyNotificationsChanged();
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

  // Every other mounted useNotifications() instance (e.g. the Navbar bell
  // while the notifications page is also open) refetches the unread count
  // immediately when any instance marks something read/deleted, instead of
  // waiting for its own next poll tick.
  useEffect(() => onNotificationsChanged(fetchUnreadCountOnly), [fetchUnreadCountOnly]);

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
