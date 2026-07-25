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
  badge?: string;
  availability?: string;
  availabilityStatus?: "normal" | "limited" | "anytime";
  comment?: string;
  category?: string;
}
