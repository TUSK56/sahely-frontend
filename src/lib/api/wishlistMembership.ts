"use client";

import {
  getMyWishlists,
  getWishlistById,
  createWishlist,
  WishlistSummary,
} from "./wishlists";

const DEFAULT_WISHLIST_NAME = "Saved";

type MembershipMap = Record<string, Set<string>>; // wishlistId -> Set<propertyId>

interface MembershipCache {
  wishlists: WishlistSummary[];
  membership: MembershipMap;
}

let cache: MembershipCache | null = null;
let inflight: Promise<MembershipCache> | null = null;

async function loadAll(): Promise<MembershipCache> {
  const wishlists = await getMyWishlists();
  const membership: MembershipMap = {};

  await Promise.all(
    wishlists.map(async (wl) => {
      try {
        const detail = await getWishlistById(wl.id);
        const ids = (detail.properties || []).map((p: any) => String(p.id));
        membership[wl.id] = new Set(ids);
      } catch {
        membership[wl.id] = new Set();
      }
    })
  );

  return { wishlists, membership };
}

/**
 * Loads (and caches) the user's wishlists + which properties belong to each.
 * Pass forceRefresh=true after add/remove to bust the cache.
 */
export async function getWishlistMembership(
  forceRefresh = false
): Promise<MembershipCache> {
  if (cache && !forceRefresh) return cache;
  if (inflight && !forceRefresh) return inflight;

  inflight = loadAll().then((result) => {
    cache = result;
    inflight = null;
    return result;
  });

  return inflight;
}

export function invalidateWishlistMembership(): void {
  cache = null;
}

/**
 * Updates the in-memory cache immediately after a successful add/remove API
 * call, instead of nulling the whole cache out. Nulling it caused a race:
 * isPropertyInAnyWishlist() short-circuits to `false` whenever cache is null,
 * so calling it right after invalidate (before any refetch resolves) always
 * reported "not wishlisted" — which is why the heart never turned gold.
 */
export function setPropertyMembership(
  wishlistId: string,
  propertyId: string | number,
  isMember: boolean
): void {
  if (!cache) return;
  const id = String(propertyId);
  if (!cache.membership[wishlistId]) {
    cache.membership[wishlistId] = new Set();
  }
  if (isMember) {
    cache.membership[wishlistId].add(id);
  } else {
    cache.membership[wishlistId].delete(id);
  }
}

/** Sync check — call getWishlistMembership() at least once first (e.g. on mount). */
export function isPropertyInAnyWishlist(propertyId: string | number): boolean {
  if (!cache) return false;
  const id = String(propertyId);
  return Object.values(cache.membership).some((set) => set.has(id));
}

let defaultWishlistIdPromise: Promise<string> | null = null;

/**
 * Resolves the single wishlist that the heart button (Search, Dashboard,
 * Property Details) adds/removes properties from with one click. Reuses
 * the user's first existing wishlist if any, otherwise creates one.
 */
export async function getOrCreateDefaultWishlistId(): Promise<string> {
  if (defaultWishlistIdPromise) return defaultWishlistIdPromise;

  defaultWishlistIdPromise = (async () => {
    const { wishlists } = await getWishlistMembership();
    const existing = wishlists.find(
      (w) => w.name === DEFAULT_WISHLIST_NAME || w.name === "My Wishlist"
    );
    if (existing) return existing.id;

    const created = await createWishlist(DEFAULT_WISHLIST_NAME);
    invalidateWishlistMembership();
    return created.id;
  })().catch((err) => {
    defaultWishlistIdPromise = null;
    throw err;
  });

  return defaultWishlistIdPromise;
}

/**
 * Full reset of every module-level cache this file keeps: `cache`/`inflight`
 * (the wishlists+membership snapshot) and the memoized default-wishlist id.
 * All three are scoped to "whoever is currently authenticated," but nothing
 * was clearing them on an identity change — a wishlist id resolved for one
 * account/session kept being reused for whichever account signed in next
 * (this module is a plain JS singleton, not per-session state), and the
 * backend correctly rejects it ("Wishlist not found") since it belongs to
 * someone else or no longer exists. Reused as a manual escape hatch too:
 * callers can invoke this directly to force a clean re-resolve after a
 * confirmed-stale-id failure, without waiting for an auth change.
 */
export function resetWishlistMembership(): void {
  cache = null;
  inflight = null;
  defaultWishlistIdPromise = null;
}

if (typeof window !== "undefined") {
  window.addEventListener("sahely:auth-changed", resetWishlistMembership);
}