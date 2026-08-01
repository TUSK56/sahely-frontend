export interface Amenity {
  id: string;
  label: string;
  icon: string;
}

export interface HouseRule {
  id: string;
  label: string;
  value: string;
  type: "allowed" | "not-allowed" | "info";
}

export interface Review {
  id: string;
  author: {
    name: string;
    avatarUrl: string;
    joinedYear: number;
  };
  rating: number;
  date: string;
  comment: string;
}

export interface PropertyLocation {
  lat: number;
  lng: number;
  address: string;
  city: string;
  country: string;
}

export interface PropertyHighlight {
  id: string;
  icon: string;
  title: string;
  subtitle?: string;
}

export interface Property {
  id: string;
  title: string;
  type: string;
  unit?: string;
  floorInfo?: string;
  rating: number;
  reviewCount: number;
  // Plain, cover-first-ordered URLs — this is the post-normalization shape.
  // The raw API returns `{ id, url, is_cover, sort_order }[]`; anything
  // constructing a Property must go through getPropertyImages() (src/lib/utils.ts)
  // to get here, never assign the raw array directly.
  images: string[];
  amenities: Amenity[];
  highlights: PropertyHighlight[];
  description: string;
  houseRules: HouseRule[];
  reviews: Review[];
  location?: PropertyLocation;
  pricePerNight: number;
  currency: string;
  maxGuests: number;
  serviceFee: number;
  bedrooms?: number;
  bathrooms?: number;
  // Real property policy times, "HH:MM:SS" (24h) — format for display via
  // formatPropertyTime() (src/lib/utils.ts), never hardcode a time string.
  checkInTime?: string;
  checkOutTime?: string;
}