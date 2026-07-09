"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import Sidebar from "@/src/components/layout/sidebar/sidebar";
import Navbar from "@/src/components/shared/Navbar";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { ProfileProvider } from "@/src/features/hooks/useProfile";
import { useBrokerWalletHistory } from "@/src/features/hooks/useBrokerWalletHistory";
import HistoryFilterTabs from "./components/HistoryFilterTabs";
import HistoryTransactionGroup from "./components/HistoryTransactionGroup";
import HistorySkeleton from "./components/HistorySkeleton";
import HistoryEmptyState from "./components/HistoryEmptyState";

export default function BrokerWalletHistoryPage() {
  const router = useRouter();
  const { filter, setFilter, groups, isLoading, error, refetch } = useBrokerWalletHistory();
  const isEmpty = !isLoading && !error && groups.length === 0;

  return (
    <ProfileProvider>
      <div className="min-h-screen flex bg-[#F5F0E8]">
        <Sidebar />

        <main className="flex-1 flex flex-col min-w-0 pt-16 md:pt-0 md:ml-[260px]">
          <Navbar />

          <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full w-full flex flex-col gap-5">
            <div className="flex items-start gap-3">
  <button
    type="button"
    onClick={() => router.back()}
    aria-label="Go back"
    className="w-9 h-9 flex items-center justify-center rounded-xl bg-white border border-[#EDEBE6] hover:border-[#1B2A41] transition-colors cursor-pointer shrink-0"
  >
    <ChevronLeft className="w-4 h-4 text-[#1A1A1A]" />
  </button>

  <div className="flex flex-col">
    <h1 className="text-2xl font-bold text-[#1A1A1A]">
      History
    </h1>
    <p className="text-sm text-[#5E6470]">
      Commissions · Payments
    </p>
  </div>
</div>
            <HistoryFilterTabs active={filter} onChange={setFilter} />

            {isLoading ? (
              <HistorySkeleton />
            ) : error ? (
              <ErrorState message={error} onRetry={refetch} />
            ) : isEmpty ? (
              <HistoryEmptyState />
            ) : (
              <div className="flex flex-col gap-6">
                {groups.map((group) => (
                  <HistoryTransactionGroup key={group.label} group={group} />
                ))}
              </div>
            )}

            <p className="text-center text-[#45464E] text-xs max-w-[250px] mx-auto leading-relaxed">
              Broker view — commissions &amp; your bookings appear here.
            </p>
          </div>
        </main>
      </div>
    </ProfileProvider>
  );
}
