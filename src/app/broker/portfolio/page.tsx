"use client";

<<<<<<< HEAD
import { useMemo, useState } from "react";
import Sidebar from "@/src/components/layout/sidebar/sidebar";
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
        <Sidebar />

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
                      <h2 className="text-[12px] font-semibold uppercase  text-[#45464E] mb-3">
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
                      <h2 className="text-[12px] font-semibold uppercase  text-[#45464E] my-3">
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
=======
import { useState } from "react";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";
import Navbar from "@/src/components/shared/Navbar";
import {
  Copy,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  XCircle,
  Clock,
  CheckCircle,
} from "lucide-react";
import React from "react";

interface TopEarner {
  id: string;
  title: string;
  ownerName: string;
  bookings: string;
  commission: string;
  image: string;
  statusText: string;
  status: "Live" | "Pending";
}

interface NotLiveItem {
  id: string;
  title: string;
  description: string;
  image: string;
  statusText: string;
  status: "Pending" | "Issue" | "Cancelled";
  isIssueDescriptionRed?: boolean;
}

const topEarners: TopEarner[] = [
  {
    id: "earner-1",
    title: "Azure Beach Villa",
    ownerName: "Layla M.",
    bookings: "24",
    commission: "EGP 41,200",
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=120&q=80",
    statusText: "Live",
    status: "Live",
  },
  {
    id: "earner-2",
    title: "Lagoon Retreat",
    ownerName: "Sara A.",
    bookings: "18",
    commission: "EGP 33,600",
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=120&q=80",
    statusText: "Live",
    status: "Live",
  },
  {
    id: "earner-3",
    title: "Golden Dunes",
    ownerName: "Tarek S.",
    bookings: "—",
    commission: "—",
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=120&q=80",
    statusText: "Pending",
    status: "Pending",
  },
];

const notLiveItems: NotLiveItem[] = [
  {
    id: "notlive-1",
    title: "Golden Dunes",
    description: "Owner Tarek S. - under review",
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=120&q=80",
    statusText: "Pending",
    status: "Pending",
  },
  {
    id: "notlive-2",
    title: "Marina Loft",
    description: "Issue - needs better photos",
    image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=120&q=80",
    statusText: "Issue",
    status: "Issue",
    isIssueDescriptionRed: true,
  },
  {
    id: "notlive-3",
    title: "Palm Chalet",
    description: "Owner withdrew listing",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=120&q=80",
    statusText: "Cancelled",
    status: "Cancelled",
  },
];

export default function BrokerPortfolioPage() {
  const [activeTab, setActiveTab] = useState<"all" | "live" | "pending" | "issue">("all");
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText("KARIM-4821");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Filter lists based on tab selection
  const filteredTopEarners = topEarners.filter((item) => {
    if (activeTab === "all") return true;
    if (activeTab === "live") return item.status === "Live";
    if (activeTab === "pending") return item.status === "Pending";
    return false; // Issue tab is not represented in Top Earners
  });

  const filteredNotLive = notLiveItems.filter((item) => {
    if (activeTab === "all") return true;
    if (activeTab === "pending") return item.status === "Pending";
    if (activeTab === "issue") return item.status === "Issue";
    return false; // Live/Cancelled items filters
  });

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] broker-portfolio-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .broker-portfolio-page { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      {/* Broker Sidebar */}
      <BrokerSidebar />

      <div className="flex-1 flex flex-col min-w-0 md:ml-[260px] pt-16 md:pt-0">
        {/* Top Navbar */}
        <Navbar bgColor="bg-white" />

        {/* Content Wrapper */}
        <div className="w-full px-8 pb-8 pt-4">
          
          {/* Top Stats Banner */}
          <div className="bg-[#1B2A4E] rounded-[24px] p-6 mb-6 text-white relative overflow-hidden shadow-lg border border-white/5">
            <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-white/[0.02] border border-white/5 pointer-events-none" />
            
            <div className="relative z-10 mb-6">
              <span className="text-[11px] text-white/50 font-bold uppercase tracking-widest block mb-1">
                Commission earned this season
              </span>
              <p className="font-extrabold text-3.5xl tracking-tight text-[#FFDF9D]">EGP 312,400</p>
            </div>

            {/* Counts grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4 relative z-10 text-center border-t border-white/10 pt-6">
              <div className="border-r border-white/10 last:border-none">
                <p className="font-bold text-2xl tracking-tight text-white mb-0.5">51</p>
                <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Live</p>
              </div>
              <div className="border-r border-white/10 last:border-none">
                <p className="font-bold text-2xl tracking-tight text-white mb-0.5">2</p>
                <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Pending</p>
              </div>
              <div className="border-r border-white/10 last:border-none">
                <p className="font-bold text-2xl tracking-tight text-[#E25C3D] mb-0.5">1</p>
                <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Issue</p>
              </div>
              <div>
                <p className="font-bold text-2xl tracking-tight text-white/70 mb-0.5">1</p>
                <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Cancelled</p>
              </div>
            </div>
          </div>

          {/* Referral Code Card */}
          <div className="bg-white rounded-2xl p-5 mb-6 border border-dashed border-[#C5A572]/40 flex items-center justify-between shadow-sm">
            <div>
              <p className="text-[10px] font-bold text-[#5E6470] tracking-widest uppercase mb-1">
                Your Referral Code
              </p>
              <p className="text-xl font-bold text-[#C5A572] tracking-wide">KARIM-4821</p>
            </div>
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B2A41] text-white hover:bg-[#243652] transition-colors font-semibold text-xs shrink-0 shadow-sm active:scale-[0.98]"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all border ${
                activeTab === "all"
                  ? "bg-[#1B2A41] text-white border-[#1B2A41] shadow-sm"
                  : "bg-white text-[#5E6470] hover:bg-gray-50 border-gray-100"
              }`}
            >
              All 55
            </button>
            <button
              onClick={() => setActiveTab("live")}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all border ${
                activeTab === "live"
                  ? "bg-[#1B2A41] text-white border-[#1B2A41] shadow-sm"
                  : "bg-white text-[#5E6470] hover:bg-gray-50 border-gray-100"
              }`}
            >
              Live 51
            </button>
            <button
              onClick={() => setActiveTab("pending")}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all border ${
                activeTab === "pending"
                  ? "bg-[#1B2A41] text-white border-[#1B2A41] shadow-sm"
                  : "bg-white text-[#5E6470] hover:bg-gray-50 border-gray-100"
              }`}
            >
              Pending 2
            </button>
            <button
              onClick={() => setActiveTab("issue")}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all border ${
                activeTab === "issue"
                  ? "bg-[#1B2A41] text-white border-[#1B2A41] shadow-sm"
                  : "bg-white text-[#5E6470] hover:bg-gray-50 border-gray-100"
              }`}
            >
              Issue 1
            </button>
          </div>

          {/* TOP EARNERS Section */}
          {filteredTopEarners.length > 0 && (
            <div className="mb-6">
              <h2 className="text-[#5E6470] text-[10px] font-bold tracking-widest uppercase mb-3">
                Top Earners
              </h2>
              <div className="flex flex-col gap-3">
                {filteredTopEarners.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-16 h-16 rounded-xl object-cover border border-gray-100 shrink-0"
                      />
                      <div>
                        <h3 className="font-bold text-sm text-[#1A1A1A] leading-snug mb-0.5">{item.title}</h3>
                        <p className="text-xs text-[#5E6470]">Owner • {item.ownerName}</p>
                        
                        {/* Compact Stats Row */}
                        <div className="flex gap-4 mt-2 text-[10px] font-bold">
                          <div>
                            <span className="text-[#9AA1AC] uppercase mr-1">Bookings</span>
                            <span className="text-[#1A1A1A]">{item.bookings}</span>
                          </div>
                          <div>
                            <span className="text-[#9AA1AC] uppercase mr-1">Your Commission</span>
                            <span className={item.commission !== "—" ? "text-[#1B7A43]" : "text-[#1A1A1A]"}>
                              {item.commission}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <span
                      className={`text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider text-white shrink-0 ${
                        item.status === "Live" ? "bg-[#1B7A43]" : "bg-[#E25C3D]"
                      }`}
                    >
                      {item.statusText}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NOT LIVE Section */}
          {filteredNotLive.length > 0 && (
            <div className="mb-8">
              <h2 className="text-[#5E6470] text-[10px] font-bold tracking-widest uppercase mb-3">
                Not Live
              </h2>
              <div className="flex flex-col gap-3">
                {filteredNotLive.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-12 h-12 rounded-xl object-cover border border-gray-100 shrink-0"
                      />
                      <div>
                        <h3 className="font-bold text-sm text-[#1A1A1A] leading-snug mb-0.5">{item.title}</h3>
                        <p className={`text-xs ${item.isIssueDescriptionRed ? "text-[#D64545] font-semibold" : "text-[#5E6470]"}`}>
                          {item.description}
                        </p>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <span
                      className={`text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider text-white shrink-0 ${
                        item.status === "Pending"
                          ? "bg-[#E25C3D]"
                          : item.status === "Issue"
                          ? "bg-[#D64545]"
                          : "bg-gray-400"
                      }`}
                    >
                      {item.statusText}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer branding */}
          <div className="text-center py-6 border-t border-gray-200/40 mt-12">
            <p className="text-[#1A1A1A] font-bold text-lg tracking-[0.3em] mb-3">
              S A H E L Y
            </p>
            <p className="text-[#C5A572] text-xs font-semibold mb-3">
              Verified Chalets. Zero Chaos.
            </p>
            <p className="text-[#5E6470] text-xs">
              You&apos;ve reached the end • North Coast, Egypt
            </p>
          </div>

        </div>
      </div>
    </div>
>>>>>>> 74ac902faf3d39a82786df8cb412e27012cb3a28
  );
}
