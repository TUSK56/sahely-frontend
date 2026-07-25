const BOOKINGS_CHANGED_EVENT = "sahely:bookings-changed";

// Cross-component "bookings changed" signal, for when an Owner approves/rejects
// a booking and any Renter/Broker booking view mounted in the same session
// needs to refetch. Mirrors the existing window CustomEvent pub-sub idiom
// already used by bookingReviewsStore.ts. The backend remains the source of
// truth either way — this only nudges already-mounted views to re-fetch it.
export function notifyBookingsChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(BOOKINGS_CHANGED_EVENT));
}

export function onBookingsChanged(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(BOOKINGS_CHANGED_EVENT, callback);
  return () => window.removeEventListener(BOOKINGS_CHANGED_EVENT, callback);
}
