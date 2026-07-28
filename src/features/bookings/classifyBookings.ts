import type { BookingItemResponse } from "@/src/app/renter/booking/bookingService";

/**
 * Single source of truth for turning a flat bookings list into booking-page
 * categories, reused by the My Bookings hub and its dedicated tab pages so
 * they can't drift out of sync with each other.
 *
 * Status-only, by explicit requirement: nothing here reads check_in,
 * check_out, or today's date. A booking's category is derived exclusively
 * from the backend's own `status` and `paymentStatus` fields — real,
 * confirmed values only (PENDING_OWNER_APPROVAL / CONFIRMED / CHECKED_IN /
 * COMPLETED / CANCELLED, and PENDING / PAID / EXPIRED for payment) — no
 * additional statuses are invented, and no date comparison ever promotes or
 * demotes a booking between categories.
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
export function isBookingPayable(booking: BookingItemResponse): boolean {
  return (
    (booking.status === CONFIRMED_BOOKING_STATUS || booking.status === APPROVED_BOOKING_STATUS) &&
    booking.paymentStatus !== PAID_PAYMENT_STATUS
  );
}

// A CONFIRMED-or-APPROVED *and paid* booking counts as Upcoming — approval
// alone does not move a booking here, matching the required lifecycle
// exactly. Mirrors isBookingPayable's own CONFIRMED-or-APPROVED check above:
// approval can leave a booking at either status, and paying it off never
// promotes `status` to CONFIRMED on its own — checking CONFIRMED only left a
// paid APPROVED booking with no category at all (not awaitingPayment since
// it's paid, not upcoming since status isn't literally CONFIRMED).
export function isUpcomingBooking(booking: BookingItemResponse): boolean {
  return (
    (booking.status === CONFIRMED_BOOKING_STATUS || booking.status === APPROVED_BOOKING_STATUS) &&
    booking.paymentStatus === PAID_PAYMENT_STATUS
  );
}

export function isActiveBooking(booking: BookingItemResponse): boolean {
  return booking.status === CHECKED_IN_STATUS;
}

export function isPastBooking(booking: BookingItemResponse): boolean {
  return booking.status === COMPLETED_STATUS;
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
  return {
    pending: bookings.filter(isPendingBooking),
    awaitingPayment: bookings.filter(isBookingPayable),
    upcoming: bookings.filter(isUpcomingBooking),
    active: bookings.find(isActiveBooking),
    past: bookings.filter(isPastBooking),
    cancelled: bookings.filter(isCancelled),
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

// Broker "All Bookings" hero priority — deliberately different order from
// selectPrimaryBooking above: active (checked-in) first, otherwise the most
// recently completed stay, otherwise the soonest upcoming one, so the hero
// is never empty as long as the broker has any booking history at all (past
// or upcoming), not just an active or upcoming one.
export function selectBrokerHeroBooking(classified: ClassifiedBookings): BookingItemResponse | undefined {
  return (
    classified.active ??
    mostRecentCheckOut(classified.past) ??
    earliestCheckIn(classified.upcoming)
  );
}

// Shared status → display-label mapping, reused by every booking card/page
// (My Bookings hub, payment-request page, ...) so the same status always
// reads as the same label everywhere. "ACTIVE NOW" and "AWAITING PAYMENT"
// are the only UI-only labels (there is no friendlier real value for either
// combination); every other label is a direct mapping of a real `status`
// value — never inferred from dates — so an unrecognized status still shows
// through rather than being hidden. `paymentStatus` is optional so callers
// that only have a bare status (no payment info) still get a sensible label.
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
