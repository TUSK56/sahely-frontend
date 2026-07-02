"use client";

import Navbar from "@/src/components/shared/Navbar";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { useWalletHistory } from "@/src/features/hooks/useWalletHistory";
import HistoryFilterTabs from "./components/HistoryFilterTabs";
import HistoryTransactionGroup from "./components/HistoryTransactionGroup";
import HistorySkeleton from "./components/HistorySkeleton";
import HistoryEmptyState from "./components/HistoryEmptyState";

export default function WalletHistoryPage() {
  const { filter, setFilter, groups, isLoading, error, refetch } = useWalletHistory();
  const isEmpty = !isLoading && !error && groups.length === 0;

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full w-full">
          <div className="mb-5">
            <h1 className="text-2xl font-bold text-[#1A1A1A]">History</h1>
            <p className="text-sm text-[#5E6470]">Payments · Credit · Violations</p>
          </div>

          <div className="mb-5">
            <HistoryFilterTabs active={filter} onChange={setFilter} />
          </div>

          {isLoading ? (
            <HistorySkeleton />
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : isEmpty ? (
            <HistoryEmptyState />
          ) : (
            <div className="flex flex-col gap-5">
              {groups.map((group) => (
                <HistoryTransactionGroup key={group.label} group={group} />
              ))}
            </div>
          )}

          <p className="text-center text-[#9CA3AF] text-xs mt-8 max-w-xs mx-auto leading-relaxed">
            Fresher view — every booking payment, credit top-up & violation in one place.
          </p>
        </div>
      </main>
    </div>
  );
}
