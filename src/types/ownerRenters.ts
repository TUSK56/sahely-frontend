export interface Renter {
  firstName: string;
  lastName: string;
  avatarUrl: string;
  email: string;
  phone: string;
}

// Property fields aren't part of the confirmed contract for this endpoint,
// so every field here is optional and read defensively in the mapper.
export interface RenterBookingProperty {
  id?: string;
  title?: string;
  name?: string;
  coverImageUrl?: string;
  images?: string[];
  image?: string;
  city?: string;
  governorate?: string;
  addressLine1?: string;
}

export interface RenterBooking {
  id: string;
  renter: Renter;
  property?: RenterBookingProperty;
  checkIn: string;
  checkOut: string;
  checkInAt: string;
  checkOutAt: string;
  numberOfNights: number;
  numberOfGuests: number;
  status: string;
  paymentStatus: string;
  specialRequests: string | null;
  ownerPayout: number;
  totalCharged: number;
  securityDepositPiastres: number;
}

// GET /properties/mine/renters groups bookings by state; this app only
// consumes upcoming_renters today, but the other groups are kept as an
// open index since their shape isn't part of this integration's contract.
export interface OwnerRentersData {
  upcoming_renters: RenterBooking[];
  [group: string]: RenterBooking[] | undefined;
}

export interface GetOwnerRentersResponse {
  success: boolean;
  data: OwnerRentersData;
}

// UI-ready shape consumed by the Upcoming Renters card components.
export interface UpcomingRenterCard {
  id: string;
  propertyName: string;
  propertyInfo: string;
  image: string;
  guestName: string;
  guestAvatar: string;
  meta: string;
  dateRange: string;
  guestsInfo: string;
  price: number;
}

export interface DetailQuickFact {
  icon: "villa" | "beds" | "baths" | "guests";
  label: string;
}

// UI-ready shape for the booking detail page. Only carries fields the
// renters API actually provides — sections with no backing data (photo
// gallery beyond one image, pre-arrival checklist, guest trips/joined-year)
// are omitted by the page rather than faked. quickFacts is populated only
// when the booking's property can be matched against the owner's own
// property list (GET /properties/mine); otherwise it's an empty array.
export interface UpcomingRenterBookingDetail {
  id: string;
  images: string[];
  propertyName: string;
  location: string;
  quickFacts: DetailQuickFact[];
  guestName: string;
  guestAvatarUrl: string;
  guestEmail: string;
  guestPhone: string;
  orderNo: string;
  checkIn: string;
  checkOut: string;
  guestsBreakdown: string;
  payout: number;
  totalCharged: number;
}
