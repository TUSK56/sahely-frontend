"use client";

import {
  getMyWishlists,
  createWishlist,
  addPropertyToWishlist,
  removePropertyFromWishlist,
} from "@/src/lib/api/wishlists";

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

export const defaultWishlist: WishlistItem[] = [
  // ── Summer '24 Retreats (12) ──
  {
    id: "figma-1",
    title: "Seaside Serenity",
    location: "Fouka Bay, North Coast",
    price: 12500,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80",
    beds: 4,
    baths: 3,
    pool: true,
    badge: "PRICE DROP ALERT",
    availability: "Aug 14 - Aug 21",
    availabilityStatus: "normal",
    comment: "Omar: \"pricey but the pool 😍\"",
    category: "Summer '24 Retreats",
  },
  {
    id: "figma-2",
    title: "Azure Horizon Loft",
    location: "Marassi, North Coast",
    price: 12500,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80",
    beds: 5,
    baths: 3,
    pool: true,
    availability: "Limited: 2 days left",
    availabilityStatus: "limited",
    comment: "Nour: \"3 min to the beach!\"",
    category: "Summer '24 Retreats",
  },
  {
    id: "figma-3",
    title: "Lagoon Sanctuary",
    location: "Hacienda Bay",
    price: 12500,
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&q=80",
    beds: 2,
    baths: 2,
    pool: true,
    availability: "Available Anytime",
    availabilityStatus: "anytime",
    comment: "sara: \"pricey but the pool 😍\"",
    category: "Summer '24 Retreats",
  },
  {
    id: "figma-s4",
    title: "CyanVilla",
    location: "Marassi, Sidi Abdel Rahman",
    price: 15500,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80",
    beds: 5,
    baths: 4,
    pool: true,
    availability: "Aug 20 - Aug 27",
    availabilityStatus: "normal",
    comment: "Habiba: \"Beautiful beachfront property\"",
    category: "Summer '24 Retreats",
  },
  {
    id: "figma-s5",
    title: "The Marassi Loft",
    location: "Marassi, Sidi Abdel Rahman",
    price: 9200,
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=80",
    beds: 2,
    baths: 2,
    pool: true,
    availability: "Available Anytime",
    availabilityStatus: "anytime",
    comment: "Youssef: \"Highly recommended!\"",
    category: "Summer '24 Retreats",
  },
  {
    id: "figma-s6",
    title: "Villa Azur",
    location: "North Coast, Alexandria",
    price: 12500,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1513584684374-8bab748fbf90?w=800&q=80",
    beds: 4,
    baths: 3,
    pool: true,
    availability: "Aug 1 - Aug 8",
    availabilityStatus: "normal",
    comment: "Farida: \"Lovely architecture\"",
    category: "Summer '24 Retreats",
  },
  {
    id: "figma-s7",
    title: "Lagoon Retreat",
    location: "Marassi",
    price: 6200,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    beds: 3,
    baths: 2,
    pool: true,
    availability: "Aug 15 - Aug 22",
    availabilityStatus: "normal",
    comment: "Nour: \"3 min to beach\"",
    category: "Summer '24 Retreats",
  },
  {
    id: "figma-s8",
    title: "Golden Dunes",
    location: "Hacienda Bay",
    price: 3800,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&q=80",
    beds: 2,
    baths: 2,
    pool: false,
    availability: "Limited: 1 day left",
    availabilityStatus: "limited",
    comment: "Hassan: \"Amazing views\"",
    category: "Summer '24 Retreats",
  },
  {
    id: "figma-s9",
    title: "Azure Oasis",
    location: "Almaza Bay",
    price: 12500,
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80",
    beds: 5,
    baths: 4,
    pool: true,
    availability: "Available Anytime",
    availabilityStatus: "anytime",
    comment: "Farouk: \"Absolute luxury\"",
    category: "Summer '24 Retreats",
  },
  {
    id: "figma-s10",
    title: "Sunset Loft",
    location: "Telal",
    price: 2400,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80",
    beds: 1,
    baths: 1,
    pool: false,
    availability: "Aug 12 - Aug 19",
    availabilityStatus: "normal",
    comment: "Ziad: \"Cozy and quiet\"",
    category: "Summer '24 Retreats",
  },
  {
    id: "figma-s11",
    title: "Royal Palms Villa",
    location: "Sidi Heneish",
    price: 8500,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
    beds: 4,
    baths: 3,
    pool: true,
    availability: "Available Anytime",
    availabilityStatus: "anytime",
    comment: "Hana: \"Beautiful beach\"",
    category: "Summer '24 Retreats",
  },
  {
    id: "figma-s12",
    title: "Coral Cove Chalet",
    location: "Fouka Bay",
    price: 4100,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80",
    beds: 2,
    baths: 2,
    pool: false,
    availability: "Aug 14 - Aug 21",
    availabilityStatus: "normal",
    comment: "Salma: \"Clean and tidy\"",
    category: "Summer '24 Retreats",
  },

  // ── Honeymoon Villas (4) ──
  {
    id: "figma-h1",
    title: "Sunset Paradise Villa",
    location: "Almaza Bay",
    price: 15000,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=800&q=80",
    beds: 2,
    baths: 2,
    pool: true,
    availability: "Available Anytime",
    availabilityStatus: "anytime",
    comment: "Dana: \"Absolutely magical!\"",
    category: "Honeymoon Villas",
  },
  {
    id: "figma-h2",
    title: "Romantic Cove Chalet",
    location: "Sidi Heneish",
    price: 18000,
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    beds: 1,
    baths: 1,
    pool: true,
    availability: "Available Anytime",
    availabilityStatus: "anytime",
    comment: "Youssef: \"Unforgettable views.\"",
    category: "Honeymoon Villas",
  },
  {
    id: "figma-h3",
    title: "Secluded Oasis",
    location: "Hacienda Bay",
    price: 11000,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80",
    beds: 2,
    baths: 2,
    pool: true,
    availability: "Limited: 3 days left",
    availabilityStatus: "limited",
    comment: "Ali: \"Very private and quiet\"",
    category: "Honeymoon Villas",
  },
  {
    id: "figma-h4",
    title: "Honeymoon Suite",
    location: "Marassi Shores",
    price: 13500,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
    beds: 1,
    baths: 1,
    pool: true,
    availability: "Aug 20 - Aug 25",
    availabilityStatus: "normal",
    comment: "Maha: \"Perfect cozy honeymoon stay\"",
    category: "Honeymoon Villas",
  },

  // ── Beachfront Lofts (8) ──
  {
    id: "figma-b1",
    title: "Silver Sands Loft",
    location: "Almaza Bay",
    price: 9500,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    beds: 2,
    baths: 1,
    pool: false,
    availability: "Available Anytime",
    availabilityStatus: "anytime",
    comment: "Laila: \"Steps from the shore.\"",
    category: "Beachfront Lofts",
  },
  {
    id: "figma-b2",
    title: "The Glass Penthouse",
    location: "Marassi",
    price: 14000,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&q=80",
    beds: 3,
    baths: 2,
    pool: true,
    availability: "Available Anytime",
    availabilityStatus: "anytime",
    comment: "Kareem: \"Incredible sunset!\"",
    category: "Beachfront Lofts",
  },
  {
    id: "figma-b3",
    title: "Waves Edge Loft",
    location: "Telal, North Coast",
    price: 8000,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80",
    beds: 2,
    baths: 1,
    pool: false,
    availability: "Aug 10 - Aug 15",
    availabilityStatus: "normal",
    comment: "Sherif: \"Literally on the beach!\"",
    category: "Beachfront Lofts",
  },
  {
    id: "figma-b4",
    title: "Breeze Loft",
    location: "Fouka Bay",
    price: 10500,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80",
    beds: 2,
    baths: 2,
    pool: true,
    availability: "Available Anytime",
    availabilityStatus: "anytime",
    comment: "Noha: \"Loved the modern design\"",
    category: "Beachfront Lofts",
  },
  {
    id: "figma-b5",
    title: "Modern Skyline Loft",
    location: "Marassi",
    price: 9000,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80",
    beds: 2,
    baths: 1,
    pool: false,
    availability: "Aug 18 - Aug 25",
    availabilityStatus: "normal",
    comment: "Mostafa: \"Clean and chic\"",
    category: "Beachfront Lofts",
  },
  {
    id: "figma-b6",
    title: "Oceanview Studio Loft",
    location: "Hacienda Bay",
    price: 7500,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=80",
    beds: 1,
    baths: 1,
    pool: false,
    availability: "Limited: 5 days left",
    availabilityStatus: "limited",
    comment: "Tarek: \"Great value\"",
    category: "Beachfront Lofts",
  },
  {
    id: "figma-b7",
    title: "Salty Air Penthouse",
    location: "Sidi Heneish",
    price: 12000,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1513584684374-8bab748fbf90?w=800&q=80",
    beds: 3,
    baths: 2,
    pool: true,
    availability: "Available Anytime",
    availabilityStatus: "anytime",
    comment: "Jana: \"Wonderful balcony views\"",
    category: "Beachfront Lofts",
  },
  {
    id: "figma-b8",
    title: "The Horizon Loft",
    location: "Cesar, North Coast",
    price: 15000,
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=800&q=80",
    beds: 2,
    baths: 2,
    pool: true,
    availability: "Available Anytime",
    availabilityStatus: "anytime",
    comment: "Nasser: \"Outstanding luxury\"",
    category: "Beachfront Lofts",
  },

  // ── Family Reunions (3) ──
  {
    id: "figma-f1",
    title: "Grand Palace Villa",
    location: "Marassi",
    price: 25000,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80",
    beds: 6,
    baths: 5,
    pool: true,
    availability: "Available Anytime",
    availabilityStatus: "anytime",
    comment: "Mostafa: \"Perfect for the whole family!\"",
    category: "Family Reunions",
  },
  {
    id: "figma-f2",
    title: "The White House Villa",
    location: "Cesar",
    price: 15200,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=800&q=80",
    beds: 6,
    baths: 5,
    pool: true,
    availability: "Available Anytime",
    availabilityStatus: "anytime",
    comment: "Omar: \"Spacious and gorgeous\"",
    category: "Family Reunions",
  },
  {
    id: "figma-f3",
    title: "Royal Palms Mansion",
    location: "Sidi Heneish",
    price: 22000,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
    beds: 7,
    baths: 6,
    pool: true,
    availability: "Aug 15 - Aug 30",
    availabilityStatus: "normal",
    comment: "Rania: \"Huge gardens, kids loved it!\"",
    category: "Family Reunions",
  },
];

const LOCAL_STORAGE_KEY = "sahely_wishlist";
const WISHLIST_MAP_KEY = "sahely_category_wishlist_map";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isRealPropertyId(id: string | number): id is string {
  return typeof id === "string" && UUID_REGEX.test(id);
}

// ───────────────────── category ⇄ real wishlist_id cache ─────────────────────

function getCategoryMap(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_MAP_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveCategoryMap(map: Record<string, string>): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(WISHLIST_MAP_KEY, JSON.stringify(map));
}

async function ensureWishlistIdForCategory(category: string): Promise<string | null> {
  const map = getCategoryMap();
  if (map[category]) return map[category];

  try {
    const remoteList = await getMyWishlists();
    const existing = remoteList.find((w) => w.name === category);

    if (existing) {
      map[category] = existing.id;
      saveCategoryMap(map);
      return existing.id;
    }

    const created = await createWishlist(category);
    map[category] = created.id;
    saveCategoryMap(map);
    return created.id;
  } catch (err) {
    console.warn(`[wishlistStore] Could not resolve backend wishlist for "${category}":`, err);
    return null;
  }
}

export function getWishlist(): WishlistItem[] {
  if (typeof window === "undefined") {
    return defaultWishlist;
  }
  const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaultWishlist));
    return defaultWishlist;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return defaultWishlist;
  }
}

// ⬇️ بقت async وبتستنى الـ backend sync قبل ما ترجع
export async function addToWishlist(item: WishlistItem): Promise<void> {
  if (typeof window === "undefined") return;
  const list = getWishlist();
  if (!list.some((i) => i.id === item.id)) {
    const updated = [item, ...list];
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("wishlist-updated"));
  }

  if (isRealPropertyId(item.id) && item.category) {
    await syncAddToBackend(item.category, item.id);
  }
}

async function syncAddToBackend(category: string, propertyId: string) {
  try {
    const wishlistId = await ensureWishlistIdForCategory(category);
    if (!wishlistId) return;
    await addPropertyToWishlist(wishlistId, propertyId);
  } catch (err) {
    console.warn("[wishlistStore] Failed to add property to backend wishlist:", err);
  }
}

// ⬇️ بقت async وبتستنى الـ backend sync قبل ما ترجع
export async function removeFromWishlist(id: string | number): Promise<void> {
  if (typeof window === "undefined") return;
  const list = getWishlist();
  const removedItem = list.find((i) => i.id === id);
  const updated = list.filter((i) => i.id !== id);
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event("wishlist-updated"));

  if (removedItem && isRealPropertyId(id) && removedItem.category) {
    await syncRemoveFromBackend(removedItem.category, id);
  }
}

async function syncRemoveFromBackend(category: string, propertyId: string) {
  try {
    const wishlistId = await ensureWishlistIdForCategory(category);
    if (!wishlistId) return;
    await removePropertyFromWishlist(wishlistId, propertyId);
  } catch (err) {
    console.warn("[wishlistStore] Failed to remove property from backend wishlist:", err);
  }
}

export function isInWishlist(id: string | number): boolean {
  if (typeof window === "undefined") return false;
  const list = getWishlist();
  return list.some((i) => i.id === id);
}