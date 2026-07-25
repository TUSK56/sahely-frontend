// BOOKING_APPROVED notifications carry a booking reference — the only way
// the UI can know which booking to open payment for. The backend has been
// inconsistent about casing elsewhere (see bookingService.ts, reviews.ts),
// so both bookingId and booking_id/property_id are read; useNotifications.ts
// normalizes onto bookingId/propertyId before this reaches consumers.
export interface NotificationMetadata {
  bookingId?: string;
  propertyId?: string;
  booking_id?: string;
  property_id?: string;
  [key: string]: unknown;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  isRead: boolean;
  type?: string;
  createdAt: string;
  metadata?: NotificationMetadata;
}

export interface NotificationPreferences {
  emailEnabled: boolean;
  pushEnabled: boolean;
  smsEnabled: boolean;
  bookingReminders: boolean;
  promotional: boolean;
}

// Snake case DTO payload format for backend
export interface UpdateNotificationPreferencesDto {
  email_enabled?: boolean;
  push_enabled?: boolean;
  sms_enabled?: boolean;
  booking_reminders?: boolean;
  promotional?: boolean;
}

export interface GetNotificationsResponse {
  success: boolean;
  data: {
    notifications: Notification[];
    total: number;
    page: number;
    limit: number;
  } | Notification[]; // Handle both paginated object and direct array formats
}

export interface GetNotificationPreferencesResponse {
  success: boolean;
  data: {
    email_enabled: boolean;
    push_enabled: boolean;
    sms_enabled: boolean;
    booking_reminders: boolean;
    promotional: boolean;
    [key: string]: unknown;
  };
}
