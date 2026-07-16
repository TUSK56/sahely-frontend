"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getWishlistMembership,
  isPropertyInAnyWishlist,
  setPropertyMembership,
  getOrCreateDefaultWishlistId,
} from "@/src/lib/api/wishlistMembership";
import { addPropertyToWishlist, removePropertyFromWishlist } from "@/src/lib/api/wishlists";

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
    getWishlistMembership().then(refresh).catch(() => {});
    window.addEventListener("wishlist-membership-updated", refresh);
    return () => window.removeEventListener("wishlist-membership-updated", refresh);
  }, [propertyId, refresh]);

  const toggle = useCallback(async () => {
    if (toggling) return;
    const wasWishlisted = wishlisted;

    setToggling(true);
    setError(null);
    try {
      const wishlistId = await getOrCreateDefaultWishlistId();
      if (wasWishlisted) {
        await removePropertyFromWishlist(wishlistId, String(propertyId));
      } else {
        await addPropertyToWishlist(wishlistId, String(propertyId));
      }
      setPropertyMembership(wishlistId, propertyId, !wasWishlisted);
      setWishlisted(!wasWishlisted);
      window.dispatchEvent(new Event("wishlist-membership-updated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update wishlist.");
    } finally {
      setToggling(false);
    }
  }, [propertyId, toggling, wishlisted]);

  return { wishlisted, toggling, error, toggle };
}
