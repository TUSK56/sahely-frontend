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
  showPicker: boolean;
  openPicker: () => void;
  closePicker: () => void;
}

/**
 * Single source of truth for the heart button everywhere it appears
 * (Property Details, Search, Dashboard). Manages wishlist membership state
 * and WishlistPickerPopup visibility.
 */
export function useWishlistToggle(propertyId: string | number): UseWishlistToggleReturn {
  const [wishlisted, setWishlisted] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const openPicker = useCallback(() => {
    setShowPicker(true);
  }, []);

  const closePicker = useCallback(() => {
    setShowPicker(false);
  }, []);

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
      console.error("[useWishlistToggle] Failed to toggle wishlist:", err);
      setError(err instanceof Error ? err.message : "Failed to update wishlist.");
    } finally {
      setToggling(false);
    }
  }, [propertyId, toggling, wishlisted]);

  return { wishlisted, toggling, error, toggle, showPicker, openPicker, closePicker };
}
