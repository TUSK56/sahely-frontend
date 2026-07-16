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
}