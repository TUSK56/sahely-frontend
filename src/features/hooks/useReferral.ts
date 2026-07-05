"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMyReferral } from "@/src/lib/api/referral";
import { ApiError, clearAuthToken } from "@/src/lib/api/client";
import type { ReferralInfo } from "@/src/types/referral";

interface UseReferralReturn {
  referral: ReferralInfo | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useReferral(): UseReferralReturn {
  const router = useRouter();
  const [referral, setReferral] = useState<ReferralInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getMyReferral()
      .then((response) => {
        if (cancelled) return;
        setReferral(response.data);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          clearAuthToken();
          router.push("/login");
          return;
        }
        setError(err instanceof Error ? err.message : "Failed to load referral info.");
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

  return { referral, isLoading, error, refetch };
}