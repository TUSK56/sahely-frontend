"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getRecentTransactions,
  getWalletSummary,
  initiateTopUp,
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
  // Initiates a real Paymob top-up and redirects the browser to checkout —
  // it does NOT update the wallet balance locally. Returns false only if the
  // request itself failed before redirect (e.g. validation, network, rate limit).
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

    Promise.allSettled([
      getWalletSummary(),
      getRecentTransactions(RECENT_TRANSACTIONS_LIMIT),
    ]).then(([summaryResult, transactionsResult]) => {
      if (cancelled) return;

      if (summaryResult.status === "fulfilled") {
        setSummary(summaryResult.value);
      }
      if (transactionsResult.status === "fulfilled") {
        setTransactions(transactionsResult.value);
      }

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

  const addCredit = useCallback(async (amount: number) => {
    setIsAddingCredit(true);
    setAddCreditError(null);
    try {
      const { checkoutUrl } = await initiateTopUp({ amount });
      // Defensive guard: never redirect to an empty/undefined URL — browsers
      // coerce window.location.href = undefined into the literal relative
      // path "undefined", which 404s (observed live as /renter/undefined).
      if (!checkoutUrl) {
        throw new Error("Top-up succeeded but no checkout link was returned. Please try again.");
      }
      // Full-page redirect to Paymob's hosted checkout — the wallet balance
      // updates later via webhook, not on this page, so there is nothing to
      // set in local state here.
      window.location.href = checkoutUrl;
      return true;
    } catch (err) {
      setAddCreditError(err instanceof Error ? err.message : "Failed to start top-up.");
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