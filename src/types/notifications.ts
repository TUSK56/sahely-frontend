export interface Notification {
  id: string;
  title: string;
  body: string;
  isRead: boolean;
  type?: string;
  createdAt: string;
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
