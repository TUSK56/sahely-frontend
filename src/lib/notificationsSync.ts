const NOTIFICATIONS_CHANGED_EVENT = "sahely:notifications-changed";

// Cross-component "notifications changed" signal — mirrors the existing
// bookingsSync.ts window CustomEvent pub-sub idiom. Every useNotifications()
// call is independent local state, so marking a notification as read on the
// notifications page wouldn't otherwise update the Navbar bell's own
// unread count until its next poll tick; this makes that update immediate.
export function notifyNotificationsChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT));
}

export function onNotificationsChanged(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, callback);
  return () => window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, callback);
}
