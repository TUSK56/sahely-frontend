"use client";

import { useCallback, useEffect, useState } from "react";
import { getWalletTransactionHistory } from "@/src/services/walletService";
import { groupTransactionsByMonth, type WalletTransactionGroup } from "@/src/lib/wallet";
import type { WalletHistoryFilter, WalletTransaction } from "@/src/types/wallet";

interface UseWalletHistoryReturn {
  filter: WalletHistoryFilter;
  setFilter: (filter: WalletHistoryFilter) => void;
  groups: WalletTransactionGroup[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useWalletHistory(): UseWalletHistoryReturn {
  const [filter, setFilterState] = useState<WalletHistoryFilter>("all");
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getWalletTransactionHistory(filter)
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

  const setFilter = useCallback((next: WalletHistoryFilter) => {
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
