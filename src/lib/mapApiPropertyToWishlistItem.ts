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
// /wishlists/:id) — and the compare endpoint (GET /wishlists/:id/compare) —
// to WishlistItem. Renter's and owner's wishlist pages each
// used to keep their own independently-hand-written copy of this mapper,
// and had already drifted on rating/pool defaults and field-name fallbacks
// (a live instance of "duplicated logic, one copy fixed without the
// other") — this merges both into one function, defensively checking every
// field-name variant either previous copy relied on, so both pages read
// the exact same interpretation of the same response shape. `category` is
// still passed in by the caller since it's page-specific UI, not something
// this endpoint returns.
export function mapWishlistDetailPropertyToItem(p: any, category: string): WishlistItem {
  // Compare / wishlist-detail items are sometimes wrapped as
  // `{ property: { …fields } }` or `{ …joinFields, …propertyFields }`.
  const src =
    p?.property && typeof p.property === "object" && !Array.isArray(p.property)
      ? { ...p, ...p.property }
      : p;

  const nightlyRate = parseFloat(src.nightlyRate ?? src.nightly_rate ?? "0") || 0;
  const price = nightlyRate > 0
    ? nightlyRate
    : src.basePricePerNight
    ? piastresToEgp(src.basePricePerNight)
    : (src.pricePerNight ?? src.price_per_night ?? 0);

  const beds = src.bedrooms ?? src.beds ?? 3;
  const baths = src.bathrooms ?? src.baths ?? 2;

  const location = resolveWishlistLocation(src);

  const rating = parseFloat(src.averageRating ?? src.average_rating ?? src.rating ?? "0") || 0;

  const image = getPropertyImages(src)[0] || FALLBACK_IMAGES.default;

  const rawType = src.propertyType ?? src.property_type ?? src.type ?? "";
  const propertyType = typeof rawType === "string" ? rawType.trim() : String(rawType || "");

  return {
    id: src.id ?? p.id,
    title: src.title ?? "Luxury Stay",
    location,
    price,
    rating,
    image,
    beds,
    baths,
    pool: src.pool ?? true,
    badge: src.isFeatured ? "FEATURED" : undefined,
    propertyType: propertyType || undefined,
    availability: undefined,
    availabilityStatus: "normal",
    // Do not invent comments from property descriptions — wait for a real
    // comments/notes API before populating this field.
    comment: undefined,
    category,
  };
}

/**
 * Build a display location from every field-name variant property payloads
 * use across wishlist-detail, compare, search, and owner property shapes.
 * Always returns a non-empty trimmed string.
 */
function resolveWishlistLocation(src: any): string {
  const asText = (value: unknown): string =>
    typeof value === "string" ? value.trim() : "";

  // Some payloads send `location` as a ready-made display string.
  if (typeof src.location === "string" && src.location.trim()) {
    return src.location.trim();
  }

  const loc = src.location && typeof src.location === "object" ? src.location : null;
  const address = src.address && typeof src.address === "object" ? src.address : null;

  const city = asText(
    src.city ?? loc?.city ?? address?.city ?? src.compound ?? src.compoundName ?? src.compound_name
  );
  const area = asText(
    src.governorate ??
      loc?.governorate ??
      loc?.state ??
      loc?.region ??
      address?.governorate ??
      src.addressLine1 ??
      src.address_line_1 ??
      loc?.address
  );
  const country = asText(src.country ?? loc?.country ?? address?.country);

  const parts = [city, area].filter(Boolean);
  if (parts.length > 0) {
    return parts.join(", ");
  }
  if (country) return country;
  return "North Coast, Egypt";
}
