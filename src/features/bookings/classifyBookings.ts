import type { BookingItemResponse } from "@/src/app/renter/booking/bookingService";

/**
 * Single source of truth for turning a flat bookings list into
 * Active / Upcoming / Past, reused by the My Bookings hub and its three
 * dedicated tab pages so they can't drift out of sync with each other.
 *
 * Dates are compared on their calendar-day portion only (`YYYY-MM-DD`) —
 * comparing a full ISO datetime string against a bare date string via `<`/`>`
 * is unreliable on the check-in/check-out day itself (a longer, time-suffixed
 * string sorts as "greater" than the bare date it shares a prefix with).
 *
 * Status is trusted where it's meaningful (`cancelled` always excludes,
 * `completed` always counts as past) but otherwise the category is derived
 * from dates, since not every non-cancelled status (e.g. `pending`,
 * `disputed`) should hide a booking from Upcoming/Active.
 *
 * `checkIn`/`checkOut` are typed as required strings, but a booking record
 * could in principle come back without them (e.g. an incomplete/draft
 * record) — `dateOnly` guards against that instead of throwing, and a
 * booking with an unusable date is simply left out of Active/Upcoming (its
 * `completed` status can still place it in Past).
 */

const dateOnly = (iso: string | null | undefined): string | null =>
  typeof iso === "string" && iso.length > 0 ? iso.slice(0, 10) : null;

export function todayDateOnly(): string {
  return dateOnly(new Date().toISOString())!;
}

export function isCancelled(booking: BookingItemResponse): boolean {
  return booking.status === "cancelled";
}

export function isActiveBooking(
  booking: BookingItemResponse,
  today: string = todayDateOnly()
): boolean {
  const checkIn = dateOnly(booking.checkIn);
  const checkOut = dateOnly(booking.checkOut);
  if (!checkIn || !checkOut) return false;
  return !isCancelled(booking) && checkIn <= today && checkOut >= today;
}

export function isUpcomingBooking(
  booking: BookingItemResponse,
  today: string = todayDateOnly()
): boolean {
  const checkIn = dateOnly(booking.checkIn);
  if (!checkIn) return false;
  return !isCancelled(booking) && checkIn > today;
}

export function isPastBooking(
  booking: BookingItemResponse,
  today: string = todayDateOnly()
): boolean {
  if (isCancelled(booking)) return false;
  if (booking.status === "completed") return true;
  const checkOut = dateOnly(booking.checkOut);
  return checkOut !== null && checkOut < today;
}

export interface ClassifiedBookings {
  active: BookingItemResponse | undefined;
  upcoming: BookingItemResponse[];
  past: BookingItemResponse[];
}

export function classifyBookings(bookings: BookingItemResponse[]): ClassifiedBookings {
  const today = todayDateOnly();
  return {
    active: bookings.find((b) => isActiveBooking(b, today)),
    upcoming: bookings.filter((b) => isUpcomingBooking(b, today)),
    past: bookings.filter((b) => isPastBooking(b, today)),
  };
}
