"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMawsemProfile } from "@/src/lib/api/mawsem";
import { ApiError, clearAuthToken } from "@/src/lib/api/client";
import type { MawsemProfile } from "@/src/types/mawsem";

interface UseMawsemProfileReturn {
  profile: MawsemProfile | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useMawsemProfile(): UseMawsemProfileReturn {
  const router = useRouter();
  const [profile, setProfile] = useState<MawsemProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getMawsemProfile()
      .then((response) => {
        if (cancelled) return;
        setProfile(response.data);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          clearAuthToken();
          router.push("/login");
          return;
        }
        setError(err instanceof Error ? err.message : "Failed to load Mawsem profile.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken, router]);

  const refetch = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadToken((t) => t + 1);
  }, []);

  return { profile, isLoading, error, refetch };
}
