"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMawsemCurrentSeason } from "@/src/lib/api/mawsem";
import { ApiError, clearAuthToken } from "@/src/lib/api/client";
import type { MawsemSeason } from "@/src/types/mawsem";

interface UseMawsemSeasonReturn {
  season: MawsemSeason | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useMawsemSeason(): UseMawsemSeasonReturn {
  const router = useRouter();
  const [season, setSeason] = useState<MawsemSeason | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getMawsemCurrentSeason()
      .then((response) => {
        if (cancelled) return;
        setSeason(response.data);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          clearAuthToken();
          router.push("/login");
          return;
        }
        setError(err instanceof Error ? err.message : "Failed to load season info.");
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

  return { season, isLoading, error, refetch };
}
