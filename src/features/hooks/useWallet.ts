"use client";

import { useCallback, useEffect, useState } from "react";
import {
  addCredit as addCreditRequest,
  getRecentTransactions,
  getWalletSummary,
} from "@/src/services/walletService";
import type { WalletSummary, WalletTransaction } from "@/src/types/wallet";

const RECENT_TRANSACTIONS_LIMIT = 3;

interface UseWalletReturn {
  summary: WalletSummary | null;
  transactions: WalletTransaction[];
  isLoading: boolean;
  error: string | null;
  isAddingCredit: boolean;
  addCreditError: string | null;
  addCredit: (amount: number) => Promise<boolean>;
  refetch: () => void;
}

export function useWallet(): UseWalletReturn {
  const [summary, setSummary] = useState<WalletSummary | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddingCredit, setIsAddingCredit] = useState(false);
  const [addCreditError, setAddCreditError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    Promise.all([getWalletSummary(), getRecentTransactions(RECENT_TRANSACTIONS_LIMIT)])
      .then(([summaryData, recentTransactions]) => {
        if (cancelled) return;
        setSummary(summaryData);
        setTransactions(recentTransactions);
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

  const addCredit = useCallback(async (amount: number) => {
    setIsAddingCredit(true);
    setAddCreditError(null);
    try {
      const result = await addCreditRequest({ amount });
      setSummary(result.summary);
      setTransactions((prev) => [result.transaction, ...prev].slice(0, RECENT_TRANSACTIONS_LIMIT));
      return true;
    } catch (err) {
      setAddCreditError(err instanceof Error ? err.message : "Failed to add credit.");
      return false;
    } finally {
      setIsAddingCredit(false);
    }
  }, []);

  const refetch = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadToken((t) => t + 1);
  }, []);

  return {
    summary,
    transactions,
    isLoading,
    error,
    isAddingCredit,
    addCreditError,
    addCredit,
    refetch,
  };
}
