"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getWishlistMembership,
  isPropertyInAnyWishlist,
  setPropertyMembership,
  getOrCreateDefaultWishlistId,
  resetWishlistMembership,
} from "@/src/lib/api/wishlistMembership";
import { addPropertyToWishlist, removePropertyFromWishlist } from "@/src/lib/api/wishlists";
import { ApiError } from "@/src/lib/api/client";

interface UseWishlistToggleReturn {
  wishlisted: boolean;
  toggling: boolean;
  error: string | null;
  toggle: () => Promise<void>;
}

/**
 * Single source of truth for the heart button everywhere it appears
 * (Property Details, Search, Dashboard). One click adds/removes the
 * property from the user's default wishlist via the real Wishlist API.
 */
export function useWishlistToggle(propertyId: string | number): UseWishlistToggleReturn {
  const [wishlisted, setWishlisted] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setWishlisted(isPropertyInAnyWishlist(propertyId));
  }, [propertyId]);

  useEffect(() => {
    getWishlistMembership()
      .then(refresh)
      .catch((err) => {
        // Swallowed on purpose (this only seeds the initial heart state, a
        // 401/network failure here shouldn't block the rest of the page) —
        // but silent meant an expired/missing token showed up only as "the
        // heart never fills in and clicking it does nothing," with zero
        // trace. Logging costs nothing and makes that diagnosable.
        console.error("[useWishlistToggle] Failed to load wishlist membership:", err);
      });
    window.addEventListener("wishlist-membership-updated", refresh);
    return () => window.removeEventListener("wishlist-membership-updated", refresh);
  }, [propertyId, refresh]);

  const toggle = useCallback(async () => {
    if (toggling) return;
    const wasWishlisted = wishlisted;

    setToggling(true);
    setError(null);
    try {
      const applyChange = (id: string) =>
        wasWishlisted
          ? removePropertyFromWishlist(id, String(propertyId))
          : addPropertyToWishlist(id, String(propertyId));

      let wishlistId = await getOrCreateDefaultWishlistId();
      try {
        await applyChange(wishlistId);
      } catch (err) {
        // The memoized default-wishlist id can go stale (the wishlist was
        // deleted, or — before resetWishlistMembership() was wired to auth
        // changes — a previous account/session's id was still cached in
        // this module-level singleton). The backend's 404 is the only
        // reliable signal for that; on exactly that failure, drop every
        // cached id/membership value and retry once against a freshly
        // resolved wishlist instead of surfacing a confusing "not found".
        if (err instanceof ApiError && err.status === 404) {
          resetWishlistMembership();
          wishlistId = await getOrCreateDefaultWishlistId();
          await applyChange(wishlistId);
        } else {
          throw err;
        }
      }
      setPropertyMembership(wishlistId, propertyId, !wasWishlisted);
      setWishlisted(!wasWishlisted);
      window.dispatchEvent(new Event("wishlist-membership-updated"));
    } catch (err) {
      // Every caller of this hook renders the heart from `wishlisted` alone
      // and never reads `error`, so a 401/404/network failure here previously
      // had zero visible trace anywhere — the button just silently did
      // nothing. Logging it doesn't fix the underlying failure, but it turns
      // an unreproducible "the icon doesn't work" into an actual status code
      // to act on.
      console.error("[useWishlistToggle] Failed to toggle wishlist:", err);
      setError(err instanceof Error ? err.message : "Failed to update wishlist.");
    } finally {
      setToggling(false);
    }
  }, [propertyId, toggling, wishlisted]);

  return { wishlisted, toggling, error, toggle };
}
