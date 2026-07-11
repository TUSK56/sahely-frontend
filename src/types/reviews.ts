export interface ReviewUser {
  id: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
  role?: string; // "OWNER" | "BROKER" | "RENTER" ...
}

export interface ReviewProperty {
  id: string;
  title?: string;
  coverImage?: string;
}

export interface Review {
  id: string;
  bookingId?: string;
  propertyId?: string;
  type?: string;
  rating: number;
  comment?: string;
  reviewerId?: string;
  revieweeId?: string;
  reviewer?: ReviewUser;
  reviewee?: ReviewUser;
  property?: ReviewProperty;
  ownerResponse?: string;
  createdAt?: string;
}

export interface GetReviewsResponse {
  success: boolean;
  data: unknown[];
}