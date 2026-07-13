"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMawsemLevels } from "@/src/lib/api/mawsem";
import { ApiError, clearAuthToken } from "@/src/lib/api/client";
import type { MawsemLevel } from "@/src/types/mawsem";

interface UseMawsemLevelsReturn {
  levels: MawsemLevel[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useMawsemLevels(): UseMawsemLevelsReturn {
  const router = useRouter();
  const [levels, setLevels] = useState<MawsemLevel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getMawsemLevels()
      .then((response) => {
        if (cancelled) return;
        setLevels(response.data.levels);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          clearAuthToken();
          router.push("/login");
          return;
        }
        setError(err instanceof Error ? err.message : "Failed to load levels.");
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

  return { levels, isLoading, error, refetch };
}
