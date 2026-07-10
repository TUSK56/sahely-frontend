"use client";

import { useCallback, useEffect, useState } from "react";
import { getLatestWithdrawalRequest } from "@/src/services/brokerWalletService";
import type { BrokerWithdrawalRequest } from "@/src/types/broker";

interface UseWithdrawalRequestReturn {
  request: BrokerWithdrawalRequest | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useWithdrawalRequest(): UseWithdrawalRequestReturn {
  const [request, setRequest] = useState<BrokerWithdrawalRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getLatestWithdrawalRequest()
      .then((data) => {
        if (cancelled) return;
        setRequest(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load withdrawal request.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const refetch = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadToken((t) => t + 1);
  }, []);

  return { request, isLoading, error, refetch };
}
