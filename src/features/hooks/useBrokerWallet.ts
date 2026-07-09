"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getBrokerWalletSummary,
  getRecentCommissions,
} from "@/src/services/brokerWalletService";
import type {
  BrokerCommissionTransaction,
  BrokerWalletSummary,
} from "@/src/types/broker";

const RECENT_COMMISSIONS_LIMIT = 5;

interface UseBrokerWalletReturn {
  summary: BrokerWalletSummary | null;
  commissions: BrokerCommissionTransaction[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useBrokerWallet(): UseBrokerWalletReturn {
  const [summary, setSummary] = useState<BrokerWalletSummary | null>(null);
  const [commissions, setCommissions] = useState<BrokerCommissionTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getBrokerWalletSummary(),
      getRecentCommissions(RECENT_COMMISSIONS_LIMIT),
    ])
      .then(([summaryData, recentCommissions]) => {
        if (cancelled) return;
        setSummary(summaryData);
        setCommissions(recentCommissions);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load wallet data.");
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

  return { summary, commissions, isLoading, error, refetch };
}
