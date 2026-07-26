"use client";

import { useCallback, useEffect, useState } from "react";
import { getUserPublicProfile, type PublicUserProfile } from "@/src/lib/api/profile";
import { ApiError } from "@/src/lib/api/client";

interface UseRenterPublicProfileReturn {
  profile: PublicUserProfile | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

// Reuses the existing GET /users/:id service (getUserPublicProfile) — this
// hook only adds the loading/error/refetch state every other data hook in
// this app already follows, it doesn't duplicate the fetch itself.
export function useRenterPublicProfile(userId?: string): UseRenterPublicProfileReturn {
  const [profile, setProfile] = useState<PublicUserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (!userId) {
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    getUserPublicProfile(userId)
      .then((data) => {
        if (!cancelled) setProfile(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : "Failed to load profile.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, reloadToken]);

  const refetch = useCallback(() => setReloadToken((t) => t + 1), []);

  return { profile, isLoading, error, refetch };
}
