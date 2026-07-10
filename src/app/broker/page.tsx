"use client";

import { useMemo, useState } from "react";
import Navbar from "@/src/components/shared/Navbar";
import { ProfileProvider } from "@/src/features/hooks/useProfile";
import { CommissionSummaryCard } from "./components/CommissionSummaryCard";
import { ReferralCodeBar } from "./components/ReferralCodeBar";
import {
  PortfolioFilterTabs,
  type PortfolioFilterKey,
} from "./components/PortfolioFilterTabs";
import { EarnerPropertyCard } from "./components/EarnerPropertyCard";
import { NotLivePropertyRow } from "./components/NotLivePropertyRow";
import { MOCK_PORTFOLIO_SUMMARY } from "./data/mockPortfolioData";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";

export default function BrokerPortfolioPage() {
  const [activeFilter, setActiveFilter] = useState<PortfolioFilterKey>("all");
  const summary = MOCK_PORTFOLIO_SUMMARY;

  const allProperties = useMemo(
    () => [...summary.topEarners, ...summary.notLive],
    [summary.topEarners, summary.notLive]
  );

  const countByStatus = (status: PortfolioFilterKey) =>
    allProperties.filter((p) => p.status === status).length;

  const filterTabs = [
    { key: "all" as const, label: "All", count: allProperties.length },
    { key: "live" as const, label: "Live", count: countByStatus("live") },
    { key: "pending" as const, label: "Pending", count: countByStatus("pending") },
    { key: "issue" as const, label: "Issue", count: countByStatus("issue") },
  ];

  const topEarners = useMemo(
    () =>
      activeFilter === "all"
        ? summary.topEarners
        : summary.topEarners.filter((p) => p.status === activeFilter),
    [activeFilter, summary.topEarners]
  );

  const notLive = useMemo(
    () =>
      activeFilter === "all"
        ? summary.notLive
        : summary.notLive.filter((p) => p.status === activeFilter),
    [activeFilter, summary.notLive]
  );

  const hasNoResults = topEarners.length === 0 && notLive.length === 0;

  return (
    <ProfileProvider>
      <div className="min-h-screen flex bg-[#F5F0E8]">
        <BrokerSidebar />

        <main className="flex-1 flex flex-col min-w-0 pt-16 md:pt-0 md:ml-[260px]">
          <Navbar />

          <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full w-full flex flex-col gap-5">
            <CommissionSummaryCard
              commissionEarned={summary.commissionEarned}
              currency={summary.currency}
              seasonLabel={summary.seasonLabel}
              stats={summary.stats}
            />

            <div className="bg-white rounded-2xl border border-dashed border-[#D8D3C8] sm:p-6 flex flex-col gap-5">
              <ReferralCodeBar />
            </div>

            <section>
              <PortfolioFilterTabs
                tabs={filterTabs}
                activeKey={activeFilter}
                onChange={setActiveFilter}
              />

              {hasNoResults ? (
                <p className="text-sm text-[#9CA3AF] py-4">No properties match this filter.</p>
              ) : (
                <>
                  {topEarners.length > 0 && (
                    <>
                      <h2 className="text-[12px] font-semibold uppercase text-[#45464E] mb-3">
                        Top Earners
                      </h2>
                      <div className="flex flex-col gap-3">
                        {topEarners.map((property) => (
                          <EarnerPropertyCard key={property.id} property={property} />
                        ))}
                      </div>
                    </>
                  )}

                  {notLive.length > 0 && (
                    <>
                      <h2 className="text-[12px] font-semibold uppercase text-[#45464E] my-3">
                        Not Live
                      </h2>
                      <section className="bg-white rounded-2xl border border-[#EDEBE6] p-5">
                        <div className="flex flex-col">
                          {notLive.map((property) => (
                            <NotLivePropertyRow key={property.id} property={property} />
                          ))}
                        </div>
                      </section>
                    </>
                  )}
                </>
              )}
            </section>
          </div>
        </main>
      </div>
    </ProfileProvider>
  );
}
