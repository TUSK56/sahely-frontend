export type OwnerPropertyStatus =
  | "active"
  | "draft"
  | "pending_review"
  | "paused"
  | "deleted";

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
  images?: string[];
}

export interface GetMyPropertiesResponse {
  success: boolean;
  data: OwnerProperty[];
}
