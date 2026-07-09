"use client";

import { useCallback, useEffect, useState } from "react";
import { getBrokerWalletHistory } from "@/src/services/brokerWalletService";
import { groupTransactionsByMonth, type WalletTransactionGroup } from "@/src/lib/wallet";
import type { BrokerHistoryFilter, BrokerWalletHistoryTransaction } from "@/src/types/broker";

interface UseBrokerWalletHistoryReturn {
  filter: BrokerHistoryFilter;
  setFilter: (filter: BrokerHistoryFilter) => void;
  groups: WalletTransactionGroup<BrokerWalletHistoryTransaction>[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useBrokerWalletHistory(): UseBrokerWalletHistoryReturn {
  const [filter, setFilterState] = useState<BrokerHistoryFilter>("all");
  const [transactions, setTransactions] = useState<BrokerWalletHistoryTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getBrokerWalletHistory(filter)
      .then((data) => {
        if (cancelled) return;
        setTransactions(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load wallet history.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filter, reloadToken]);

  const setFilter = useCallback((next: BrokerHistoryFilter) => {
    setIsLoading(true);
    setError(null);
    setFilterState(next);
  }, []);

  const refetch = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadToken((t) => t + 1);
  }, []);

  return {
    filter,
    setFilter,
    groups: groupTransactionsByMonth(transactions),
    isLoading,
    error,
    refetch,
  };
}
