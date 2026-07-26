import type { WishlistItem } from "@/src/lib/wishlistStore";
import { getPropertyImages, piastresToEgp } from "@/src/lib/utils";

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
  // A themed stock photo is the last resort only when the property truly
  // has no image of its own under any field name.
  const image = getPropertyImages(p)[0] || FALLBACK_IMAGES[type] || FALLBACK_IMAGES.default;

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

// Maps a property embedded in a wishlist-detail response (GET
// /wishlists/:id) to WishlistItem. Renter's and owner's wishlist pages each
// used to keep their own independently-hand-written copy of this mapper,
// and had already drifted on rating/pool defaults and field-name fallbacks
// (a live instance of "duplicated logic, one copy fixed without the
// other") — this merges both into one function, defensively checking every
// field-name variant either previous copy relied on, so both pages read
// the exact same interpretation of the same response shape. `category` is
// still passed in by the caller since it's page-specific UI, not something
// this endpoint returns.
export function mapWishlistDetailPropertyToItem(p: any, category: string): WishlistItem {
  const nightlyRate = parseFloat(p.nightlyRate ?? p.nightly_rate ?? "0") || 0;
  const price = nightlyRate > 0
    ? nightlyRate
    : p.basePricePerNight
    ? piastresToEgp(p.basePricePerNight)
    : (p.pricePerNight ?? p.price_per_night ?? 0);

  const beds = p.bedrooms ?? p.beds ?? 3;
  const baths = p.bathrooms ?? p.baths ?? 2;

  const city = p.city ?? p.location?.city ?? "";
  const governorate = p.governorate ?? p.location?.address ?? "";
  const locationParts = [city, governorate].filter(Boolean);
  const location = locationParts.length > 0 ? locationParts.join(", ") : p.country || "North Coast, Egypt";

  const rating = parseFloat(p.averageRating ?? p.average_rating ?? p.rating ?? "0") || 0;

  const image = getPropertyImages(p)[0] || FALLBACK_IMAGES.default;

  return {
    id: p.id,
    title: p.title ?? "Luxury Stay",
    location,
    price,
    rating,
    image,
    beds,
    baths,
    pool: p.pool ?? true,
    badge: p.isFeatured ? "FEATURED" : undefined,
    availability: undefined,
    availabilityStatus: "normal",
    comment: p.description ? `${String(p.description).slice(0, 60)}…` : undefined,
    category,
  };
}
