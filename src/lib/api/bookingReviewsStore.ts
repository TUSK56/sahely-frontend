"use client";

export interface BookingReview {
  rating: number;
  comment: string;
  reviewedAt: string;
}

const LOCAL_STORAGE_KEY = "sahely_booking_reviews";

function readAll(): Record<string, BookingReview> {
  if (typeof window === "undefined") return {};
  const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!stored) return {};
  try {
    return JSON.parse(stored);
  } catch {
    return {};
  }
}

export function getBookingReview(bookingId: string): BookingReview | undefined {
  return readAll()[bookingId];
}

export function saveBookingReview(
  bookingId: string,
  review: { rating: number; comment?: string }
): void {
  if (typeof window === "undefined") return;
  const all = readAll();
  all[bookingId] = {
    rating: review.rating,
    comment: review.comment ?? "",
    reviewedAt: new Date().toISOString(),
  };
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(all));
  window.dispatchEvent(new Event("booking-review-updated"));
}
