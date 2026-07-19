"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getOwnerWalletDashboard,
  getOwnerWalletSummary,
  getOwnerWalletTransactions,
  requestOwnerWithdrawal,
} from "@/src/services/ownerWalletService";
import { sanitizeMoneyErrorMessage } from "@/src/lib/utils";
import type {
  OwnerWalletDashboard,
  OwnerWalletSummary,
  OwnerWalletTransaction,
  OwnerWithdrawalResult,
} from "@/src/types/ownerWallet";

const RECENT_TRANSACTIONS_LIMIT = 5;

interface UseOwnerWalletReturn {
  summary: OwnerWalletSummary | null;
  dashboard: OwnerWalletDashboard | null;
  transactions: OwnerWalletTransaction[];
  isLoading: boolean;
  error: string | null;
  isSubmittingWithdrawal: boolean;
  withdrawalError: string | null;
  submitWithdrawal: (
    amount: number,
    bankName: string,
    accountNumberEncrypted: string
  ) => Promise<OwnerWithdrawalResult | null>;
  refetch: () => void;
}

export function useOwnerWallet(): UseOwnerWalletReturn {
  const [summary, setSummary] = useState<OwnerWalletSummary | null>(null);
  const [dashboard, setDashboard] = useState<OwnerWalletDashboard | null>(null);
  const [transactions, setTransactions] = useState<OwnerWalletTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [isSubmittingWithdrawal, setIsSubmittingWithdrawal] = useState(false);
  const [withdrawalError, setWithdrawalError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    Promise.allSettled([
      getOwnerWalletSummary(),
      getOwnerWalletDashboard(),
      getOwnerWalletTransactions(RECENT_TRANSACTIONS_LIMIT),
    ]).then(([summaryResult, dashboardResult, transactionsResult]) => {
      if (cancelled) return;

      console.log("[wallet-debug][useOwnerWallet] settled results", {
        summaryResult,
        dashboardResult,
        transactionsResult,
      });

      if (summaryResult.status === "fulfilled") {
        setSummary(summaryResult.value);
      }
      if (dashboardResult.status === "fulfilled") {
        setDashboard(dashboardResult.value);
      }
      if (transactionsResult.status === "fulfilled") {
        setTransactions(transactionsResult.value);
      }

      // Only surface a blocking error if the summary or the dashboard failed — the
      // dashboard drives the page's headline numbers, so it's just as critical as
      // the summary; a transactions failure alone shouldn't hide data that did load.
      const criticalFailure =
        summaryResult.status === "rejected"
          ? summaryResult
          : dashboardResult.status === "rejected"
            ? dashboardResult
            : null;
      if (criticalFailure) {
        const reason = criticalFailure.reason;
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

  const submitWithdrawal = useCallback(
    async (amount: number, bankName: string, accountNumberEncrypted: string) => {
      if (isSubmittingWithdrawal) return null;
      setIsSubmittingWithdrawal(true);
      setWithdrawalError(null);
      try {
        const result = await requestOwnerWithdrawal(amount, bankName, accountNumberEncrypted);
        refetch();
        return result;
      } catch (err) {
        setWithdrawalError(
          err instanceof Error
            ? sanitizeMoneyErrorMessage(err.message)
            : "Failed to submit withdrawal request."
        );
        return null;
      } finally {
        setIsSubmittingWithdrawal(false);
      }
    },
    [isSubmittingWithdrawal, refetch]
  );

  return {
    summary,
    dashboard,
    transactions,
    isLoading,
    error,
    isSubmittingWithdrawal,
    withdrawalError,
    submitWithdrawal,
    refetch,
  };
}
