export interface WishlistItem {
  id: string | number;
  title: string;
  location: string;
  price: number;
  rating: number;
  image: string | null;
  beds: number;
  baths?: number;
  pool?: boolean;
  /** FEATURED flag on wishlist-detail items; property type on search/home items. */
  badge?: string;
  /** Real property type from wishlist-detail / compare payloads (villa, chalet, …). */
  propertyType?: string;
  availability?: string;
  availabilityStatus?: "normal" | "limited" | "anytime";
  comment?: string;
  category?: string;
}
