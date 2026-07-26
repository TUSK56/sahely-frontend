export interface OwnerBookingRenter {
  // Confirmed live on GET /bookings/pending-approval. Optional since it
  // hasn't been independently confirmed on the other booking-type endpoints
  // (active/past/approved/declined) that share this same type.
  id?: string;
  firstName: string;
  lastName: string;
  avatarUrl: string;
}

export interface OwnerBooking {
  id: string;
  // Confirmed live on GET /bookings/pending-approval, alongside renter.id
  // above (same value, different location) — optional for the same reason.
  renterId?: string;
  renter: OwnerBookingRenter;
  propertyId: string;
  checkIn: string;
  checkOut: string;
  numberOfNights: number;
  numberOfGuests: number;
  totalCharged: number;
  ownerPayout: number;
  paymentStatus: string;
  status: string;
  specialRequests: string | null;
  checkedInAt: string | null;
  completedAt: string | null;
}

export interface GetOwnerBookingsResponse {
  success: boolean;
  data: OwnerBooking[];
}

// UI-ready shape consumed by the Active Bookings card components
// (BookingCard/BookingGuest/BookingTags/BookingActions). No `rating` or
// `showRateGuest` fields: the active-bookings API response carries no data
// to back either, so they're omitted rather than invented.
export interface ActiveBookingCard {
  id: string;
  propertyName: string;
  propertyInfo: string;
  image: string;
  hostName: string;
  hostAvatar: string;
  statusNote: string;
  dateRange: string;
  guestsInfo: string;
  price: number;
}

// UI-ready shape consumed by the Past Bookings card components
// (BookingCard/PastBookingGuest/PastBookingRating). Same rationale as
// ActiveBookingCard: `guestRating`/`starsEarned`/`showRateGuest` have no
// backing data in the API response, so they're omitted rather than invented.
export interface PastBookingCard {
  id: string;
  propertyName: string;
  propertyInfo: string;
  image: string;
  hostName: string;
  hostAvatar: string;
  statusNote: string;
  dateRange: string;
  guestsInfo: string;
  price: number;
}
