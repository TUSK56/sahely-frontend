import type { BookingItemResponse } from "@/src/app/renter/booking/bookingService";

/**
 * Single source of truth for turning a flat bookings list into booking-page
 * categories, reused by the My Bookings hub and its dedicated tab pages so
 * they can't drift out of sync with each other.
 *
 * Per the current booking business contract: Pending/Cancelled are still
 * pure status gates (a booking never gets promoted into the lifecycle by
 * time alone until it's actually approved+paid, and never appears there once
 * cancelled) — but Upcoming/Active/Past are now determined by comparing the
 * current time against the booking's own CheckInDateTime/CheckOutDateTime,
 * never by `checkedInAt`, `completedAt`, or the `CHECKED_IN`/`COMPLETED`
 * status strings. Those two fields/status values are informational metadata
 * only now (e.g. "Checked in today" copy), not classification inputs.
 */

export const PENDING_OWNER_APPROVAL_STATUS = "PENDING_OWNER_APPROVAL";
export const CONFIRMED_BOOKING_STATUS = "CONFIRMED";
// Confirmed live (real booking data): the owner-approve action can leave a
// booking at status APPROVED rather than CONFIRMED while payment is still
// outstanding — CONFIRMED is also accepted below since it was separately
// confirmed live on an already-paid booking. Both are treated as "approved,
// awaiting payment" rather than assuming only one is correct.
export const APPROVED_BOOKING_STATUS = "APPROVED";
export const CHECKED_IN_STATUS = "CHECKED_IN";
export const COMPLETED_STATUS = "COMPLETED";
export const CANCELLED_STATUS = "CANCELLED";
export const PAID_PAYMENT_STATUS = "PAID";

export function isCancelled(booking: BookingItemResponse): boolean {
  return booking.status === CANCELLED_STATUS;
}

export function isPendingBooking(booking: BookingItemResponse): boolean {
  return booking.status === PENDING_OWNER_APPROVAL_STATUS;
}

// A booking only ever needs a "Pay Now" action once the owner has approved
// it (status CONFIRMED or APPROVED) and the wallet charge hasn't gone
// through yet (paymentStatus not PAID). This is also exactly the "awaiting
// payment" category: approved, but not yet paid — it deliberately does NOT
// appear in Upcoming until payment succeeds.
// Status/paymentStatus only (no other BookingItemResponse fields), so any
// narrower view of a booking — e.g. BookingStayView's StayDetails — can call
// this directly instead of re-deriving the same CONFIRMED-or-APPROVED-and-
// unpaid check locally and risking it drifting out of sync (it previously
// checked CONFIRMED only, silently missing APPROVED-but-unpaid bookings).
export function isBookingPayable(booking: { status?: string; paymentStatus?: string }): boolean {
  return (
    (booking.status === CONFIRMED_BOOKING_STATUS || booking.status === APPROVED_BOOKING_STATUS) &&
    booking.paymentStatus !== PAID_PAYMENT_STATUS
  );
}

// A CONFIRMED-or-APPROVED *and paid* booking counts as Upcoming only until
// its own CheckInDateTime arrives — approval+payment alone does not keep it
// here forever (that was the bug: a paid booking whose check-in time has
// already passed used to stay "Upcoming" indefinitely instead of becoming
// Active/Past). Mirrors isBookingPayable's own CONFIRMED-or-APPROVED check:
// approval can leave a booking at either status, and paying it off never
// promotes `status` to CONFIRMED on its own.
export function isUpcomingBooking(booking: BookingItemResponse, now: number = Date.now()): boolean {
  if (!isApprovedAndPaid(booking)) return false;
  const checkIn = getCheckInDateTime(booking);
  if (Number.isNaN(checkIn)) return false;
  return now < checkIn;
}

// The minimal shape CheckInDateTime/CheckOutDateTime need — narrower than
// BookingItemResponse so narrower views of a booking (e.g. BookingStayView's
// StayDetails) can reuse the same time-window logic without carrying every
// booking field.
export interface LifecycleTimes {
  checkIn: string;
  checkOut: string;
  checkInAt?: string;
  checkOutAt?: string;
}

// CheckInDateTime/CheckOutDateTime — the only two timestamps the business
// contract allows lifecycle decisions to use. `checkIn`/`checkOut` are this
// endpoint's confirmed-live fields (see BookingItemResponse) and take
// priority; `checkInAt`/`checkOutAt` are an unconfirmed, optional field this
// codebase speculatively added based on a *different* endpoint's shape and
// are only a fallback for the rare case checkIn/checkOut are themselves
// empty. Trusting checkInAt/checkOutAt *over* checkIn/checkOut was the exact
// bug that let a booking whose real checkOut had already passed keep
// evaluating as "still upcoming" — an unconfirmed field silently overriding
// the one this codebase actually verified.
function getCheckInDateTime(booking: LifecycleTimes): number {
  return new Date(booking.checkIn || booking.checkInAt || "").getTime();
}

function getCheckOutDateTime(booking: LifecycleTimes): number {
  return new Date(booking.checkOut || booking.checkOutAt || "").getTime();
}

// Door Access gating only — NOT a lifecycle classification. The backend
// remains the sole authority on GPS validation, PIN generation, and Smart
// Lock security; this only decides whether it's even worth asking, so the
// user gets an explanation instead of a silent/confusing backend call.
// Deliberately status-independent (unlike isActiveBooking): if a booking
// reached a screen with an Unlock button at all, it's already past the
// approval/payment gate, so only the time window matters here. Unparseable
// dates fall through to "active" (never invent a new restriction on bad
// data — let the existing backend-driven flow run exactly as before).
export type DoorAccessWindow = "before-checkin" | "active" | "after-checkout";

export function getDoorAccessWindow(booking: LifecycleTimes, now: number = Date.now()): DoorAccessWindow {
  const checkOut = getCheckOutDateTime(booking);
  if (!Number.isNaN(checkOut) && now >= checkOut) return "after-checkout";
  const checkIn = getCheckInDateTime(booking);
  if (!Number.isNaN(checkIn) && now < checkIn) return "before-checkin";
  return "active";
}

// "Confirmed" here means the booking has cleared both gates the contract
// requires before time can ever move it into Upcoming/Active/Past: owner
// approval (CONFIRMED or APPROVED) and payment (PAID). A booking stuck
// pending or awaiting payment never becomes Active/Past just because its
// original dates have elapsed.
function isApprovedAndPaid(booking: BookingItemResponse): boolean {
  return (
    (booking.status === CONFIRMED_BOOKING_STATUS || booking.status === APPROVED_BOOKING_STATUS) &&
    booking.paymentStatus === PAID_PAYMENT_STATUS
  );
}

export function isActiveBooking(booking: BookingItemResponse, now: number = Date.now()): boolean {
  if (!isApprovedAndPaid(booking)) return false;
  const checkIn = getCheckInDateTime(booking);
  const checkOut = getCheckOutDateTime(booking);
  if (Number.isNaN(checkIn) || Number.isNaN(checkOut)) return false;
  return checkIn <= now && now < checkOut;
}

export function isPastBooking(booking: BookingItemResponse, now: number = Date.now()): boolean {
  if (!isApprovedAndPaid(booking)) return false;
  const checkOut = getCheckOutDateTime(booking);
  if (Number.isNaN(checkOut)) return false;
  return now >= checkOut;
}

export interface ClassifiedBookings {
  /** Awaiting the owner's decision — not shown in Upcoming, no Pay Now. */
  pending: BookingItemResponse[];
  /** Owner-approved, not yet paid — not shown in Upcoming, shows Pay Now. */
  awaitingPayment: BookingItemResponse[];
  /** Confirmed AND paid. */
  upcoming: BookingItemResponse[];
  /** The one currently checked-in stay, if any. */
  active: BookingItemResponse | undefined;
  past: BookingItemResponse[];
  cancelled: BookingItemResponse[];
}

export function classifyBookings(bookings: BookingItemResponse[]): ClassifiedBookings {
  // Wrapped in arrows, not passed bare: Array.prototype.filter/find call
  // their predicate with (element, index, array) — isUpcomingBooking/
  // isActiveBooking/isPastBooking's optional second `now` parameter would
  // otherwise silently receive the array index instead of Date.now().
  return {
    pending: bookings.filter((b) => isPendingBooking(b)),
    awaitingPayment: bookings.filter((b) => isBookingPayable(b)),
    upcoming: bookings.filter((b) => isUpcomingBooking(b)),
    active: bookings.find((b) => isActiveBooking(b)),
    past: bookings.filter((b) => isPastBooking(b)),
    cancelled: bookings.filter((b) => isCancelled(b)),
  };
}

function earliestCheckIn(bookings: BookingItemResponse[]): BookingItemResponse | undefined {
  return bookings.reduce<BookingItemResponse | undefined>(
    (soonest, b) =>
      !soonest || new Date(b.checkIn).getTime() < new Date(soonest.checkIn).getTime() ? b : soonest,
    undefined
  );
}

function mostRecentCheckOut(bookings: BookingItemResponse[]): BookingItemResponse | undefined {
  return bookings.reduce<BookingItemResponse | undefined>(
    (latest, b) =>
      !latest || new Date(b.checkOut).getTime() > new Date(latest.checkOut).getTime() ? b : latest,
    undefined
  );
}

// Same "most recent checkout first" ordering as mostRecentCheckOut above,
// exposed as a full sort for any UI that browses every past stay (e.g. the
// Past tab's carousel) instead of picking just one — so the stay shown by
// default there is the same one mostRecentCheckOut would pick as the hub's
// fallback, not whatever order the backend happened to return.
export function sortPastByMostRecentCheckOut(bookings: BookingItemResponse[]): BookingItemResponse[] {
  return [...bookings].sort(
    (a, b) => new Date(b.checkOut).getTime() - new Date(a.checkOut).getTime()
  );
}

// Single source of truth for the Booking Header / Stay Information / Arrival
// Checklist slot: the active (checked-in) stay always wins; otherwise falls
// back to the next most relevant booking — soonest upcoming, then soonest
// awaiting-payment, then soonest pending, then the most recent past stay —
// so the slot isn't empty just because nothing is checked in right now.
// Callers must still gate any checked-in-only action (e.g. unlocking the
// door) on `isActiveBooking`, since this can resolve to a non-active booking.
export function selectPrimaryBooking(classified: ClassifiedBookings): BookingItemResponse | undefined {
  return (
    classified.active ??
    earliestCheckIn(classified.upcoming) ??
    earliestCheckIn(classified.awaitingPayment) ??
    earliestCheckIn(classified.pending) ??
    mostRecentCheckOut(classified.past)
  );
}

// Status-literal badge mapping for contexts that only have a bare status
// string and never reach the Upcoming/Active/Past lifecycle at all — owner
// Requests (Pending/Approved/Declined) and wallet transaction records.
// Booking-lifecycle UI (Hub, Upcoming tab, payment-request page) must use
// resolveBookingBadge below instead, which is time-aware and can't disagree
// with classifyBookings()'s own bucketing. `paymentStatus` is optional so
// callers that only have a bare status (no payment info) still get a
// sensible label.
export function resolveBookingStatusBadge(status: string, paymentStatus?: string): string {
  if (status === CHECKED_IN_STATUS) return "ACTIVE NOW";
  // APPROVED and CONFIRMED are the same "owner approved" state (see
  // isBookingPayable/isUpcomingBooking above) — paymentStatus is what
  // actually decides Awaiting Payment vs Upcoming for either one.
  if (status === APPROVED_BOOKING_STATUS || status === CONFIRMED_BOOKING_STATUS) {
    return paymentStatus !== undefined && paymentStatus !== PAID_PAYMENT_STATUS
      ? "AWAITING PAYMENT"
      : "UPCOMING";
  }
  if (status === PENDING_OWNER_APPROVAL_STATUS) return "PENDING";
  if (status === CANCELLED_STATUS) return "CANCELLED";
  if (status === COMPLETED_STATUS) return "COMPLETED";
  return status;
}

// Time-aware counterpart to resolveBookingStatusBadge above, for every place
// that renders a badge on an actual BookingItemResponse (the Hub, the
// Upcoming tab, the payment-request page) rather than a bare status string.
// Delegates to the exact same predicates classifyBookings() uses to bucket
// the booking, instead of re-deriving CHECKED_IN/COMPLETED from raw status
// independently — the two could otherwise disagree (e.g. a booking whose
// CheckOutDateTime has passed would bucket as Past here but still show
// "ACTIVE NOW" if the backend hadn't flipped `status` to COMPLETED yet).
export function resolveBookingBadge(booking: BookingItemResponse): string {
  if (isCancelled(booking)) return "CANCELLED";
  if (isPendingBooking(booking)) return "PENDING";
  if (isActiveBooking(booking)) return "ACTIVE NOW";
  if (isBookingPayable(booking)) return "AWAITING PAYMENT";
  if (isUpcomingBooking(booking)) return "UPCOMING";
  if (isPastBooking(booking)) return "COMPLETED";
  return booking.status;
}

// Reuses colors already established elsewhere in this app's design system
// (owner/properties status badges, SOS/Approve button colors) rather than
// introducing new ones.
export const BOOKING_STATUS_BADGE_STYLES: Record<string, string> = {
  "ACTIVE NOW": "bg-[#1B7A43] text-white",
  UPCOMING: "bg-[#1B2A41] text-white",
  "AWAITING PAYMENT": "bg-[#C5A572] text-[#1A1A1A]",
  PENDING: "bg-[#D97706] text-white",
  CANCELLED: "bg-[#D64545] text-white",
  COMPLETED: "bg-[#5E6470] text-white",
};
