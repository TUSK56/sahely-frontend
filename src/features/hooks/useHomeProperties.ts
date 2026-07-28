"use client";

import { useEffect, useState } from "react";
import { searchProperties } from "@/src/app/renter/propertyService";
import { mapApiPropertyToWishlistItem } from "@/src/lib/mapApiPropertyToWishlistItem";
import { excludeCurrentOwnerProperties } from "@/src/lib/propertyOwnership";
import { useProfile } from "@/src/features/hooks/useProfile";
import type { WishlistItem } from "@/src/lib/wishlistStore";

interface UseHomePropertiesReturn {
  items: WishlistItem[];
  isLoading: boolean;
  error: string | null;
}

// The single place the Home/discovery feed is assembled. An Owner can also
// browse the platform as a renter, so the raw search results are filtered
// against the logged-in user's own id — via excludeCurrentOwnerProperties,
// the one shared comparison — before anything is mapped to a card shape.
// Every Home consumer reads from this hook instead of fetching or
// filtering on its own, so the exclusion can't drift or get duplicated.
//
// Waits for the profile to resolve before fetching: filtering on a
// not-yet-loaded profile.id (undefined) would briefly render the owner's
// own listings before a second pass removed them, which is exactly the
// "must NOT see" case this exists to prevent.
export function useHomeProperties(limit: number = 8): UseHomePropertiesReturn {
  const { profile, isLoading: isProfileLoading } = useProfile();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isProfileLoading) return;
    let cancelled = false;

    async function load() {
      try {
        setIsLoading(true);
        setError(null);
        const res = await searchProperties({ limit, page: 1 });
        // res.data may be Property[] directly or {data: Property[], total: number, ...}
        const raw: any[] = Array.isArray(res.data)
          ? res.data
          : Array.isArray((res.data as any)?.data)
            ? (res.data as any).data
            : [];

        // TEMPORARY DEBUG LOGGING — remove once the filter-not-applying bug
        // is root-caused. Logs the full profile object (not just `.id`) so
        // a mismatched/renamed id field is visible, not just assumed absent.
        console.log("[Home debug] full profile object:", profile);
        console.log("[Home debug] current user id (profile?.id):", profile?.id);
        raw.forEach((property) => {
          console.log("[Home debug] property:", {
            id: property?.id,
            title: property?.title,
            ownerId: property?.ownerId,
            isOwnProperty: !!profile?.id && property?.ownerId === profile.id,
          });
        });

        const visible = excludeCurrentOwnerProperties(raw, profile?.id);
        if (!cancelled) setItems(visible.map(mapApiPropertyToWishlistItem));
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load properties:", err);
          setError("Could not load properties.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [isProfileLoading, profile?.id, limit]);

  return { items, isLoading, error };
}
