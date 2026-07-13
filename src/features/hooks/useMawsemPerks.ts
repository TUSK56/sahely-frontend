"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMawsemPerks } from "@/src/lib/api/mawsem";
import { ApiError, clearAuthToken } from "@/src/lib/api/client";
import type { MawsemPerksData } from "@/src/types/mawsem";

interface UseMawsemPerksReturn {
  perks: MawsemPerksData | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useMawsemPerks(): UseMawsemPerksReturn {
  const router = useRouter();
  const [perks, setPerks] = useState<MawsemPerksData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getMawsemPerks()
      .then((response) => {
        if (cancelled) return;
        setPerks(response.data);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          clearAuthToken();
          router.push("/login");
          return;
        }
        setError(err instanceof Error ? err.message : "Failed to load perks.");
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

  return { perks, isLoading, error, refetch };
}
