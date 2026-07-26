export interface RequestBase {
  id: string;
  guestName: string;
  guestAvatar: string;
  rating?: number;
  verified?: boolean;
  propertyName: string;
  dateRange: string;
  guestsInfo: string;
  price: number;
}

export interface PendingRequest extends RequestBase {
  stays?: number;
  aiInsight?: string;
  showHelperCaption?: boolean;
}

export interface ApprovedRequest extends RequestBase {
  statusNote: string;
  statusBadge: "Active" | "Upcoming" | "Done";
}

export interface DeclinedRequest extends RequestBase {
  reason?: string;
}

export interface HostReview {
  rating: number;
  text: string;
  authorName: string;
  authorAvatar: string;
}

export interface RequestDetail {
  id: string;
  // The renter's real user id (booking.renterId ?? booking.renter.id,
  // confirmed live on GET /bookings/pending-approval) — undefined only if
  // the backend ever omits it, never a fabricated value. Used to navigate to
  // the renter's full profile & reviews page and to call GET /users/:id.
  renterId?: string;
  guestName: string;
  guestAvatar: string;
  rating?: number;
  staysCount?: number;
  reviewCount?: number;
  idVerified: boolean;
  propertyName: string;
  location: string;
  images: string[];
  status: string;
  checkIn: string;
  checkOut: string;
  // Raw ISO check-in/check-out (booking.checkIn/checkOut, unformatted) —
  // kept alongside the display-formatted checkIn/checkOut above because
  // POST /bookings/calculate needs date-only strings, not the "Jan 5, 2026"
  // label rendered on the page.
  checkInDate: string;
  checkOutDate: string;
  dateRange: string;
  guestsBreakdown: string;
  // Raw guest count (booking.numberOfGuests) for the same reason as
  // checkInDate/checkOutDate above — guestsBreakdown is a formatted display
  // string ("2 guests"), not usable as the API's number_of_guests payload field.
  numberOfGuests: number;
  childrenAges?: string;
  orderNo: string;
  // The property this booking is for (booking.propertyId) — required to call
  // POST /bookings/calculate for the live price breakdown below.
  propertyId: string;
  // Real, direct fields only — booking.numberOfNights/totalCharged/ownerPayout,
  // verbatim. A previous version reconstructed a breakdown via client-side
  // arithmetic (subtraction/division/percentages with no backing field at
  // all), which is exactly the "frontend-calculated pricing" this page must
  // never show. There is no base-amount/VAT/security-deposit breakdown on
  // this endpoint's own response, so the page fetches that breakdown live
  // from POST /bookings/calculate (see useBookingPriceCalculation) instead of
  // reconstructing or fabricating it here.
  nights: number;
  totalCharged: number;
  payout: number;
  // Check-in date + 1 day, matching the app's "released 24h after check-in"
  // payout policy — a mechanical derivation of the real check-in date, not
  // an invented figure.
  payoutExpectedDate: string;
  guestNote?: string;
  hostReview?: HostReview;
}
