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

    Promise.allSettled([
      getBrokerWalletSummary(),
      getRecentCommissions(RECENT_COMMISSIONS_LIMIT),
    ]).then(([summaryResult, commissionsResult]) => {
      if (cancelled) return;

      console.log("[wallet-debug][useBrokerWallet] settled results", {
        summaryResult,
        commissionsResult,
      });

      if (summaryResult.status === "fulfilled") {
        setSummary(summaryResult.value);
      }
      if (commissionsResult.status === "fulfilled") {
        setCommissions(commissionsResult.value);
      }

      // Only surface a blocking error if the summary itself failed — a commissions-list
      // failure alone shouldn't hide balance data that did load successfully.
      if (summaryResult.status === "rejected") {
        const reason = summaryResult.reason;
        setError(reason instanceof Error ? reason.message : "Failed to load wallet data.");
      }

      setIsLoading(false);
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
