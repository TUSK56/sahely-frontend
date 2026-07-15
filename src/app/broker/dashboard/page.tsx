"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bed,
  Calendar,
  ChevronRight,
  Heart,
  MapPin,
  Search,
  Star,
  Users,
} from "lucide-react";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";
import Navbar from "@/src/components/shared/Navbar";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { useProfile } from "@/src/features/hooks/useProfile";
import {
  useBrokerCommissions,
  useBrokerProperties,
  useBrokerTier,
} from "@/src/features/hooks/useBrokerData";
import { getBrokerDashboard, type BrokerProperty } from "@/src/lib/api/broker";

type DiscoveryFilter = "all" | "beachfront" | "pool";

function PropertyCard({ property }: { property: BrokerProperty }) {
  return (
    <Link
      href={`/broker/referred/${property.id}`}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group border border-gray-100 block"
    >
      <div className="relative h-40 overflow-hidden bg-[#EAEAEA]">
        {property.image ? (
          <img
            src={property.image}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#B8BCC4]">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
        )}
        <span className="absolute bottom-3 left-3 bg-[#1B2A41] text-white text-[9px] font-bold px-2 py-1 rounded tracking-wider uppercase">
          {property.status === "live" ? "Accepted · Live" : property.status}
        </span>
        <button
          onClick={(e) => e.preventDefault()}
          className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-transform"
        >
          <Heart className="w-4 h-4 text-gray-400" />
        </button>
      </div>
      <div className="p-3.5">
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-semibold text-[#1A1A1A] text-sm line-clamp-1">
            {property.title}
          </h3>
          {property.rating > 0 && (
            <div className="flex items-center gap-1 shrink-0 ml-2">
              <Star className="w-3.5 h-3.5 fill-[#C5A572] text-[#C5A572]" />
              <span className="text-xs font-semibold text-[#1A1A1A]">
                {property.rating.toFixed(1)}
              </span>
            </div>
          )}
        </div>
        <p className="text-[#5E6470] text-xs flex items-center gap-1.5 mb-3 line-clamp-1">
          <MapPin className="w-3.5 h-3.5 text-[#C5A572] shrink-0" />
          {property.location || "Location available on details"}
        </p>
        <div className="flex items-center justify-between pt-2 border-t border-gray-50">
          <div>
            <span className="text-[#1A1A1A] font-bold text-sm">
              {property.pricePerNight
                ? `${property.currency} ${property.pricePerNight.toLocaleString()}`
                : "View price"}
            </span>
            <span className="text-[#5E6470] text-xs"> / night</span>
          </div>
          {property.bedrooms ? (
            <div className="flex items-center gap-1.5 text-[#5E6470]">
              <Bed className="w-4 h-4" />
              <span className="text-xs font-medium">{property.bedrooms} Beds</span>
            </div>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-[340px] rounded-2xl bg-[#DCE1E5]" />
      <div className="h-32 rounded-[24px] bg-[#DCE1E5]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-56 rounded-2xl bg-[#E8E2D8]" />
        ))}
      </div>
    </div>
  );
}

export default function BrokerDashboardPage() {
  const { profile } = useProfile();
  const brokerProperties = useBrokerProperties();
  const commissions = useBrokerCommissions();
  const tier = useBrokerTier();

  const [dashboard, setDashboard] = useState<Awaited<ReturnType<typeof getBrokerDashboard>> | null>(null);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [filter, setFilter] = useState<DiscoveryFilter>("all");

  const loadDashboard = useCallback(() => {
    setLoadingDashboard(true);
    setDashboardError(null);
    void getBrokerDashboard()
      .then(setDashboard)
      .catch((error) =>
        setDashboardError(error instanceof Error ? error.message : "Unable to load the broker dashboard.")
      )
      .finally(() => setLoadingDashboard(false));
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadDashboard);
  }, [loadDashboard]);

  const isLoading = loadingDashboard || brokerProperties.isLoading || commissions.isLoading || tier.isLoading;
  const error = dashboardError || brokerProperties.error || commissions.error || tier.error;

  const properties = useMemo(
    () =>
      brokerProperties.properties
        .filter(
          (property) =>
            filter === "all" ||
            property.amenities.some((amenity) => amenity.toLowerCase().includes(filter))
        )
        .slice(0, 6),
    [brokerProperties.properties, filter]
  );

  const earnedThisMonth =
    dashboard?.totalEarned ||
    commissions.commissions
      .filter((item) => new Date(item.date).getMonth() === new Date().getMonth())
      .reduce((sum, item) => sum + item.amount, 0);

  const liveProperties =
    dashboard?.liveProperties || brokerProperties.properties.filter((item) => item.status === "live").length;

  const attention =
    dashboard?.propertiesNeedingAttention ||
    brokerProperties.properties.filter((item) => item.status === "issue").length;

  const brokerName = profile?.firstName || "there";
  const progress = Math.max(0, Math.min(100, tier.tier?.progressPercent ?? 0));

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] broker-dashboard w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .broker-dashboard { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <BrokerSidebar />

      <div className="flex-1 flex flex-col min-w-0 md:ml-[260px]">
        <Navbar bgColor="bg-white" />

        {/* Hero Section — same as Owner */}
        <div className="relative w-full h-[340px] overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=1400&q=80"
            alt="Mediterranean Coast"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#1B2A41]/40" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 gap-2 pb-4">
            <h1 className="text-white text-[40px] font-bold drop-shadow-lg tracking-wide">
              Find Your Coast
            </h1>
            <p className="text-white/90 text-[13px] max-w-2xl leading-relaxed">
              Experience the Mediterranean like never before. Exclusive villas, curated stays, and seamless luxury.
            </p>
            <Link
              href="/renter/search"
              className="w-full max-w-[700px] bg-white rounded-[16px] shadow-xl px-2 py-2 flex flex-wrap items-center mt-3 gap-y-2"
            >
              <div className="flex flex-col gap-0.5 flex-1 min-w-[45%] md:min-w-0 px-5 md:border-r border-gray-100">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C5A572]" />
                  <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#1B2A41]">
                    Location
                  </span>
                </div>
                <span className="text-[13px] font-medium text-[#5E6470]/60">Where to?</span>
              </div>
              <div className="flex flex-col gap-0.5 flex-1 min-w-[45%] md:min-w-0 px-5 md:border-r border-gray-100">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#C5A572]" />
                  <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#1B2A41]">
                    Dates
                  </span>
                </div>
                <span className="text-[13px] font-medium text-[#5E6470]/60">Add dates</span>
              </div>
              <div className="flex flex-col gap-0.5 flex-1 px-5">
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#C5A572]" />
                  <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#1B2A41]">
                    Guests
                  </span>
                </div>
                <span className="text-[13px] font-medium text-[#5E6470]/60">Add guests</span>
              </div>
              <span className="w-full md:w-auto justify-center bg-[#1A1A1A] text-white px-6 py-3.5 rounded-[12px] text-[14px] font-semibold flex items-center gap-2 shrink-0">
                <Search className="w-4 h-4" /> Search
              </span>
            </Link>
          </div>
        </div>

        <div className="w-full px-8 pb-8 pt-4">
          {isLoading ? (
            <DashboardSkeleton />
          ) : error ? (
            <ErrorState
              message={error}
              onRetry={() => {
                loadDashboard();
                brokerProperties.refetch();
                commissions.refetch();
                tier.refetch();
              }}
            />
          ) : (
            <>
              {/* Wave Rider — same card as Owner/Renter, fed with broker tier data */}
              <div className="relative overflow-hidden bg-[#1B2A41] rounded-[24px] p-6 mb-6 border border-white/5 shadow-md flex flex-col gap-4">
                <div className="absolute -right-20 top-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-white/[0.04] border border-white/[0.08] pointer-events-none" />
                <div className="relative z-10 flex justify-between items-center w-full">
                  <div className="flex items-center gap-4">
                    <div className="w-[48px] h-[48px] rounded-[14px] bg-gradient-to-br from-[#0EA5E9] to-[#22D3EE] flex items-center justify-center shrink-0 shadow-md">
                      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-white">
                        <path
                          d="M2 12c3-2 5 2 8 0s5-2 8 0 4-1 6-2M2 16c3-2 5 2 8 0s5-2 8 0 4-1 6-2M2 8c3-2 5 2 8 0s5-2 8 0 4-1 6-2"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <h3 className="text-white text-[19px] font-bold tracking-tight">
                        {tier.tier?.name || "Broker"}
                      </h3>
                      <p className="text-[#38BDF8] text-[13px] font-semibold">
                        {tier.tier?.ratePercent ?? 0}% commission this season
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/broker/portfolio"
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </Link>
                </div>
                <div className="relative z-10 w-full">
                  <div className="h-[7px] bg-white/10 rounded-full overflow-hidden w-full">
                    <div
                      className="h-full bg-gradient-to-r from-[#C5A572] to-[#D4AF37] rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
                <div className="relative z-10 flex justify-between items-center w-full">
                  <p className="text-white/60 text-[12.5px] font-medium">
                    {tier.tier?.progressCaption || tier.tier?.nextTierEta || "Keep referring to unlock your next tier"}
                  </p>
                </div>
              </div>

              {/* Book with Confidence — identical banner to Owner/Renter */}
              <div
                className="relative rounded-[24px] overflow-hidden mb-6 h-[150px] flex items-center px-8 shadow-md border border-[#C5A572]/20"
                style={{
                  background: "linear-gradient(135deg, #816639 0%, #A28755 50%, #C3A978 100%)",
                }}
              >
                <div className="absolute right-0 top-0 bottom-0 w-1/2 overflow-hidden pointer-events-none">
                  <div className="absolute -right-8 top-1/2 -translate-y-1/2 w-56 h-56 rounded-full bg-white/5 border border-white/10" />
                  <div className="absolute -right-24 top-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-white/5 border border-white/5" />
                  <div className="absolute -right-44 top-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-[#12233E]/3 border border-[#12233E]/5" />
                </div>
                <div className="relative z-10">
                  <h2 className="text-[#12233E] text-[24px] font-bold leading-tight tracking-tight">
                    Book with
                    <br />
                    Confidence
                  </h2>
                  <p className="text-[#12233E]/85 text-[14.5px] mt-1.5 font-medium max-w-sm">
                    Secure payments, verified properties.
                  </p>
                </div>
              </div>

              {/* Filter Pills — same as Owner */}
              <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {(["all", "beachfront", "pool"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold capitalize transition-colors whitespace-nowrap shrink-0 ${
                      filter === f ? "bg-[#1B2A41] text-white" : "bg-white text-[#5E6470] hover:bg-gray-100"
                    }`}
                  >
                    {f === "all" ? "All" : f}
                  </button>
                ))}
              </div>

              {/* Trending / Referred Properties Grid */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-[#1A1A1A] font-bold text-lg">Trending Now</h2>
                  <Link href="/broker/referred" className="text-[#C5A572] text-sm font-semibold hover:underline">
                    See All
                  </Link>
                </div>
                {properties.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {properties.map((p) => (
                      <PropertyCard key={p.id} property={p} />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl px-6 py-8 text-center border border-gray-100">
                    <p className="text-[#5E6470] text-sm">No matching properties are available yet.</p>
                  </div>
                )}
              </div>

              {/* Your Dashboard stats — same white card grid as Owner */}
              <div className="mb-6">
                <h2 className="text-[#1A1A1A] font-bold text-lg mb-4">Your Dashboard</h2>

                <Link
                  href="/broker/refer"
                  className="mb-4 bg-white rounded-2xl px-6 py-4 shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#C5A572]/15 flex items-center justify-center shrink-0">
                      <Star className="w-5 h-5 text-[#C5A572]" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#1A1A1A] mb-0.5">Refer an owner, earn 50 ★</p>
                      <p className="text-xs text-[#5E6470]">When their property gets listed and approved</p>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[#C5A572]" />
                </Link>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 text-center">
                    <p className="text-[#1B2A41] font-bold text-3xl mb-1">{earnedThisMonth.toLocaleString()}</p>
                    <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wider">
                      Earned this month
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 text-center">
                    <p className="text-[#1B2A41] font-bold text-3xl mb-1">{liveProperties}</p>
                    <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wider">
                      Live properties
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 text-center">
                    <p className="text-[#1B2A41] font-bold text-3xl mb-1">{attention}</p>
                    <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wider">
                      Need attention
                    </p>
                  </div>
                </div>
              </div>

              {/* Upcoming Check-ins — same list style as Owner's Pending Requests */}
              <div className="mb-8">
                <h2 className="text-[#1A1A1A] font-bold text-lg mb-4">Upcoming Check-ins</h2>
                {dashboard?.upcomingCheckIns.length ? (
                  <div className="flex flex-col gap-3">
                    {dashboard.upcomingCheckIns.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white rounded-2xl px-6 py-4 shadow-sm border border-gray-100 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#D3E5EA] shrink-0 flex items-center justify-center">
                            {item.image ? (
                              <img src={item.image} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <Bed className="w-5 h-5 text-[#1B2A41]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#1A1A1A] truncate">
                              {item.propertyName}
                            </p>
                            <p className="text-xs text-[#5E6470] truncate">
                              {[
                                item.guestName,
                                item.date && new Date(item.date).toLocaleDateString(),
                                item.profit ? `${item.currency} ${item.profit.toLocaleString()} profit` : "",
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          </div>
                        </div>
                        <span className="bg-[#1B2A41] text-white text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0">
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl px-6 py-8 text-center border border-gray-100">
                    <p className="text-[#5E6470] text-sm">No upcoming check-ins.</p>
                  </div>
                )}
              </div>

              {/* Refer a property — same gradient banner style as Owner's "List a new property" */}
              <Link
                href="/broker/refer"
                className="mb-8 rounded-2xl px-6 py-5 flex items-center justify-between cursor-pointer shadow-md hover:opacity-95 transition-opacity"
                style={{
                  background: "linear-gradient(135deg, #816639 0%, #A28755 50%, #C3A978 100%)",
                }}
              >
                <div>
                  <p className="text-[#12233E] text-sm font-bold mb-0.5">Refer a property</p>
                  <p className="text-[#12233E]/70 text-xs">Earn commission on every booking — share your code</p>
                </div>
                <div className="w-9 h-9 rounded-full bg-[#12233E] flex items-center justify-center shrink-0 text-white">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>

              {/* Footer — identical to Owner/Renter */}
              <div className="text-center py-6">
                <p className="text-[#1A1A1A] font-bold text-lg tracking-[0.3em] mb-3">S A H E L Y</p>
                <p className="text-[#C5A572] text-xs font-semibold mb-3">Verified Chalets. Zero Chaos.</p>
                <p className="text-[#5E6470] text-xs">You&apos;ve reached the end • North Coast, Egypt</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}