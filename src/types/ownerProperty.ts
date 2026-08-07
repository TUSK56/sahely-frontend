export type OwnerPropertyStatus =
  | "active"
  | "inactive"
  | "suspended"
  | "draft"
  | "pending_review"
  | "deleted"
  /** @deprecated Backend now returns `inactive`; kept for legacy responses. */
  | "paused";

/** Response from POST /properties/{id}/unlist or /relist */
export interface ListingVisibilityResponse {
  id: string;
  status: "active" | "inactive";
  already?: boolean;
}

export interface OwnerProperty {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  ownerId: string;
  title: string;
  description: string;
  status: OwnerPropertyStatus;
  propertyType: string;
  unitNumber: string | null;
  floorNumber: number | null;
  viewType: string | null;
  compoundId: string | null;
  basePricePerNight: number;
  nightlyRate: string;
  cleaningFee: number;
  securityDeposit: number;
  cancellationPolicy: string;
  maxGuests: number;
  maxOccupancy: number;
  areaSqm: number | null;
  depositAmount: number | null;
  listingStartDate: string | null;
  listingEndDate: string | null;
  beachDistanceMeters: number | null;
  bedrooms: number;
  bathrooms: number;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  governorate: string | null;
  postalCode: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  isFeatured: boolean;
  featuredOrder: number | null;
  mawsemDiscountEligible: boolean;
  averageRating: string;
  totalReviews: number;
  coverImageUrl?: string | null;
  // Plain, cover-first-ordered URLs — this is the post-normalization shape,
  // produced by normalizeOwnerProperty() in ownerPropertyService.ts. The raw
  // API returns `{ id, url, is_cover, sort_order }[]`; never assume a raw
  // array is already this shape.
  images?: string[];
  // Real property policy times, "HH:MM:SS" (24h) — same field the renter-facing
  // Property type carries (confirmed live). Required to build a genuine
  // check-in/check-out DateTime; booking.checkIn/checkOut alone are date-only.
  checkInTime?: string;
  checkOutTime?: string;
}

export interface GetMyPropertiesResponse {
  success: boolean;
  data: OwnerProperty[];
}
