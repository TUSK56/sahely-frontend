"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { ProfileProvider } from "@/src/features/hooks/useProfile";
import { useBrokerWallet } from "@/src/features/hooks/useBrokerWallet";
import type { BrokerWalletPeriod } from "@/src/types/broker";
import { AccountVerificationBanner } from "./components/AccountVerificationBanner";
import { CommissionBalanceCard } from "./components/CommissionBalanceCard";
import { WalletPeriodToggle } from "./components/WalletPeriodToggle";
import { CommissionStatsRow } from "./components/CommissionStatsRow";
import { TierBanner } from "./components/TierBanner";
import { RecentCommissionsList } from "./components/RecentCommissionsList";
import { BrokerWalletSkeleton } from "./components/BrokerWalletSkeleton";
import { BrokerPerks } from "./components/BrokerPerks";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";
import { useBrokerPerks } from "@/src/features/hooks/useBrokerData";

export default function BrokerWalletPage() {
  const router = useRouter();
  const { summary, commissions, isLoading, error, refetch } = useBrokerWallet();
  const { perks } = useBrokerPerks();
  const [period, setPeriod] = useState<BrokerWalletPeriod>("thisMonth");

  console.log("[wallet-debug][broker/wallet/page] render", {
    summary,
    commissionsCount: commissions.length,
    isLoading,
    error,
  });

  return (
    <ProfileProvider>
      <div className="min-h-screen flex bg-[#F5F0E8]">
        <BrokerSidebar />

        <main className="flex-1 flex flex-col min-w-0 pt-16 md:pt-0 md:ml-[260px]">
          <Navbar />

          <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full w-full flex flex-col gap-5">
            {isLoading ? (
              <BrokerWalletSkeleton />
            ) : error ? (
              <ErrorState message={error} onRetry={refetch} />
            ) : summary ? (
              <>
                {!summary.isAccountVerified && <AccountVerificationBanner />}

                <h1 className="text-lg sm:text-xl font-bold text-[#1B2A41]">
                  Commission Wallet
                </h1>

                <CommissionBalanceCard
                  availableBalance={summary.availableBalance}
                  pendingBalance={summary.pendingBalance}
                  currency={summary.currency}
                  clearanceNote={summary.clearanceNote}
                  isAccountVerified={summary.isAccountVerified}
                  onWithdraw={() => router.push("/broker/payout")}
                />

                <WalletPeriodToggle activePeriod={period} onChange={setPeriod} />

                <CommissionStatsRow stats={summary.stats[period]} period={period} />

                <TierBanner tier={summary.tier} />

                <BrokerPerks perks={perks} />

                <RecentCommissionsList commissions={commissions} />
              </>
            ) : null}
          </div>
        </main>
      </div>
    </ProfileProvider>
  );
}
