import type { WishlistItem } from "@/src/lib/wishlistStore";

export const FALLBACK_IMAGES: Record<string, string> = {
  chalet: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80",
  villa: "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80",
  studio: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80",
  apartment: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=80",
  default: "https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=800&q=80",
};

// Maps the actual backend property shape to WishlistItem.
// The real API returns: nightlyRate (string EGP), bedrooms/bathrooms (number),
// city+governorate (strings at root), propertyType, averageRating (string).
export function mapApiPropertyToWishlistItem(p: any): WishlistItem {
  const nightlyRate = parseFloat(p.nightlyRate ?? p.nightly_rate ?? "0") || 0;
  const price = nightlyRate > 0 ? nightlyRate : (p.pricePerNight ?? p.price_per_night ?? 0);

  const beds = p.bedrooms ?? p.beds ?? 2;
  const baths = p.bathrooms ?? p.baths ?? 1;

  const city = p.city ?? p.location?.city ?? "";
  const governorate = p.governorate ?? p.location?.address ?? "";
  const locationStr = [city, governorate].filter(Boolean).join(", ") || "North Coast, Egypt";

  const rating = parseFloat(p.averageRating ?? p.average_rating ?? p.rating ?? "0") || 4.8;
  const type = (p.propertyType ?? p.property_type ?? p.type ?? "chalet").toLowerCase();
  const image = (p.images && p.images.length > 0)
    ? p.images[0]
    : (FALLBACK_IMAGES[type] ?? FALLBACK_IMAGES.default);

  return {
    id: p.id,
    title: p.title ?? "Luxury Stay",
    location: locationStr,
    price,
    rating,
    beds,
    baths,
    pool: false,
    image,
    badge: type.charAt(0).toUpperCase() + type.slice(1),
    availability: "Available Anytime",
    availabilityStatus: "anytime",
    comment: p.description ? `${String(p.description).slice(0, 60)}…` : undefined,
    category: "Summer '24 Retreats",
  };
}
