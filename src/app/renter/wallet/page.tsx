"use client";

import { useState } from "react";
import Navbar from "@/src/components/shared/Navbar";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { useWallet } from "@/src/features/hooks/useWallet";
import WalletBalanceCard from "./components/WalletBalanceCard";
import WalletStatsRow from "./components/WalletStatsRow";
import RecentActivityList from "./components/RecentActivityList";
import AddCreditModal from "./components/AddCreditModal";
import WalletSkeleton from "./components/WalletSkeleton";

export default function WalletPage() {
  const {
    summary,
    transactions,
    isLoading,
    error,
    isAddingCredit,
    addCreditError,
    addCredit,
    refetch,
  } = useWallet();

  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full w-full">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-[#1A1A1A]">Wallet</h1>
            <p className="text-sm text-[#5E6470]">
              Manage your Sahely credit and view recent activity.
            </p>
          </div>

          {isLoading ? (
            <WalletSkeleton />
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : summary ? (
            <div className="flex flex-col gap-5">
             <WalletBalanceCard
                balance={summary.balance}
                pendingBalance={summary.pendingBalance}
                held={summary.held}
                spendable={summary.spendable}
                withdrawable={summary.withdrawable}
                currency={summary.currency}
                onAddCredit={() => setIsModalOpen(true)}
              />

              <WalletStatsRow
                addedThisSeason={summary.addedThisSeason}
                openViolations={summary.openViolations}
                currency={summary.currency}
              />

              <RecentActivityList transactions={transactions} />
            </div>
          ) : null}
        </div>
      </main>

      {isModalOpen && (
        <AddCreditModal
          currency={summary?.currency ?? "EGP"}
          isSubmitting={isAddingCredit}
          error={addCreditError}
          onClose={() => setIsModalOpen(false)}
          onSubmit={addCredit}
        />
      )}
    </div>
  );
}
