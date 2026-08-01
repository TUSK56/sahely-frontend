const BOOKINGS_CHANGED_EVENT = "sahely:bookings-changed";

// Cross-component "bookings changed" signal, for when an Owner approves/rejects
// a booking and any Renter/Broker booking view mounted in the same session
// needs to refetch. Mirrors the existing window CustomEvent pub-sub idiom
// already used by bookingReviewsStore.ts. The backend remains the source of
// truth either way — this only nudges already-mounted views to re-fetch it.
//
// Deliberately NOT polling and NOT refetching on visibility/focus: per the
// backend contract, the frontend never re-derives booking state on its own,
// so there is nothing to "catch up on" by refreshing on a timer while the
// user is just reading a page — the booking list only actually changes as
// the result of a user action (payment, check-in/unlock, cancellation,
// owner approval/rejection), and every one of those already calls
// notifyBookingsChanged() itself. A plain mount-time fetch plus this signal
// is the whole refresh policy.
export function notifyBookingsChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(BOOKINGS_CHANGED_EVENT));
}

export function onBookingsChanged(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(BOOKINGS_CHANGED_EVENT, callback);
  return () => window.removeEventListener(BOOKINGS_CHANGED_EVENT, callback);
}
