const BROKER_STATUS_CHANGED_EVENT = "sahely:broker-status-changed";

// Cross-component "broker approval status changed" signal — mirrors the
// existing notificationsSync.ts window CustomEvent pub-sub idiom. Fired
// when a BROKER_APPROVED/BROKER_REJECTED notification is observed (see
// useNotifications.ts), so the referral-link screen (ReferralCodeBar) can
// refetch immediately instead of showing a stale referral_url until the
// broker manually reloads the page.
export function notifyBrokerStatusChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(BROKER_STATUS_CHANGED_EVENT));
}

export function onBrokerStatusChanged(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(BROKER_STATUS_CHANGED_EVENT, callback);
  return () => window.removeEventListener(BROKER_STATUS_CHANGED_EVENT, callback);
}
