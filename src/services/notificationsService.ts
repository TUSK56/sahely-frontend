import { apiFetch } from "@/src/lib/api/client";
import type {
  GetNotificationsResponse,
  GetNotificationPreferencesResponse,
  NotificationPreferences,
  UpdateNotificationPreferencesDto,
} from "@/src/types/notifications";

/**
 * Fetch list of notifications (supports pagination and filtering by read status)
 */
export async function getNotifications(
  page: number = 1,
  isRead?: "true" | "false" | "all"
): Promise<GetNotificationsResponse> {
  const queryParams = new URLSearchParams();
  queryParams.append("page", String(page));
  
  if (isRead && isRead !== "all") {
    queryParams.append("is_read", isRead);
  }

  // Use cache: "no-store" to ensure we always get fresh notifications
  return apiFetch<GetNotificationsResponse>(`/notifications?${queryParams.toString()}`, {
    method: "GET",
    cache: "no-store",
  });
}

/**
 * Mark all notifications as read
 */
export async function markAllNotificationsAsRead(): Promise<void> {
  return apiFetch<void>("/notifications/read-all", {
    method: "PUT",
  });
}

/**
 * Mark a single notification as read
 */
export async function markNotificationAsRead(notificationId: string): Promise<void> {
  return apiFetch<void>(`/notifications/${notificationId}/read`, {
    method: "PUT",
  });
}

/**
 * Delete a notification
 */
export async function deleteNotification(notificationId: string): Promise<void> {
  return apiFetch<void>(`/notifications/${notificationId}`, {
    method: "DELETE",
  });
}

/**
 * Retrieve user's notification preferences
 */
export async function getNotificationPreferences(): Promise<NotificationPreferences> {
  const res = await apiFetch<GetNotificationPreferencesResponse>("/notifications/preferences", {
    method: "GET",
    cache: "no-store",
  });

  const data = res.data;
  return {
    emailEnabled: data.email_enabled ?? false,
    pushEnabled: data.push_enabled ?? false,
    smsEnabled: data.sms_enabled ?? false,
    bookingReminders: data.booking_reminders ?? false,
    promotional: data.promotional ?? false,
  };
}

/**
 * Update user's notification preferences
 */
export async function updateNotificationPreferences(
  prefs: Partial<NotificationPreferences>
): Promise<void> {
  const payload: UpdateNotificationPreferencesDto = {};

  if (prefs.emailEnabled !== undefined) payload.email_enabled = prefs.emailEnabled;
  if (prefs.pushEnabled !== undefined) payload.push_enabled = prefs.pushEnabled;
  if (prefs.smsEnabled !== undefined) payload.sms_enabled = prefs.smsEnabled;
  if (prefs.bookingReminders !== undefined) payload.booking_reminders = prefs.bookingReminders;
  if (prefs.promotional !== undefined) payload.promotional = prefs.promotional;

  return apiFetch<void>("/notifications/preferences", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}
