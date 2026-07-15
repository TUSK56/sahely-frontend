"use client";

import { useMemo, useState } from "react";
import Navbar from "@/src/components/shared/Navbar";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";
import Loader from "@/src/components/ui/loader";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { useBrokerCommissions, useBrokerProperties } from "@/src/features/hooks/useBrokerData";
import { CommissionSummaryCard } from "./components/CommissionSummaryCard";
import { ReferralCodeBar } from "./components/ReferralCodeBar";
import { PortfolioFilterTabs, type PortfolioFilterKey } from "./components/PortfolioFilterTabs";
import { EarnerPropertyCard } from "./components/EarnerPropertyCard";
import { NotLivePropertyRow } from "./components/NotLivePropertyRow";

export default function BrokerPortfolioPage() {
  const [activeFilter, setActiveFilter] = useState<PortfolioFilterKey>("all");
  const properties = useBrokerProperties();
  const commissions = useBrokerCommissions();
  const isLoading = properties.isLoading || commissions.isLoading;
  const error = properties.error || commissions.error;
  const filtered = useMemo(() => activeFilter === "all" ? properties.properties : properties.properties.filter((item) => item.status === activeFilter), [activeFilter, properties.properties]);
  const live = filtered.filter((item) => item.status === "live");
  const notLive = filtered.filter((item) => item.status !== "live");
  const totalCommission = commissions.commissions.reduce((sum, item) => sum + item.amount, 0);
  const stats = (["live", "pending", "issue", "cancelled"] as const).map((status) => ({ status, label: status === "issue" ? "Issues" : status[0].toUpperCase() + status.slice(1), count: properties.properties.filter((item) => item.status === status).length }));

  return <div className="min-h-screen flex bg-[#F5F0E8]"><BrokerSidebar /><main className="flex-1 flex flex-col min-w-0 pt-16 md:pt-0 md:ml-[260px]"><Navbar /><div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 flex flex-col gap-5">
    {isLoading ? <div className="py-20 flex justify-center"><Loader size="lg" /></div> : error ? <ErrorState message={error} onRetry={() => { properties.refetch(); commissions.refetch(); }} /> : <>
      <CommissionSummaryCard commissionEarned={totalCommission} currency="EGP" seasonLabel="Commission earned" stats={stats} />
      <div className="bg-white rounded-2xl border border-dashed border-[#D8D3C8] p-6"><ReferralCodeBar /></div>
      <section><PortfolioFilterTabs tabs={[{ key: "all", label: "All", count: properties.properties.length }, { key: "live", label: "Live", count: stats[0].count }, { key: "pending", label: "Pending", count: stats[1].count }, { key: "issue", label: "Issues", count: stats[2].count }]} activeKey={activeFilter} onChange={setActiveFilter} />
        {filtered.length === 0 ? <p className="text-sm text-[#9CA3AF] py-4">No properties match this filter.</p> : <>{live.length > 0 && <><h2 className="text-[12px] font-semibold uppercase text-[#45464E] mb-3">Live properties</h2><div className="flex flex-col gap-3">{live.map((property) => <EarnerPropertyCard key={property.id} property={property} />)}</div></>}{notLive.length > 0 && <><h2 className="text-[12px] font-semibold uppercase text-[#45464E] my-3">Not live</h2><section className="bg-white rounded-2xl border border-[#EDEBE6] p-5"><div className="flex flex-col">{notLive.map((property) => <NotLivePropertyRow key={property.id} property={property} />)}</div></section></>}</>}
      </section>
    </>}
  </div></main></div>;
}
