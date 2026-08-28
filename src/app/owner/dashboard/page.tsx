"use client";

import { useEffect, useState, useRef, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import {
  Search,
  SearchX,
  MapPin,
  Calendar,
  Users,
  Star,
  ChevronRight,
  Bed,
  Building2,
  CheckCircle2,
  XCircle,
  BarChart3,
  Heart,
} from "lucide-react";
import Link from "next/link";
import { useOwnerProperties } from "@/src/features/hooks/useOwnerProperties";
import { useHomeProperties } from "@/src/features/hooks/useHomeProperties";
import type { WishlistItem } from "@/src/lib/wishlistStore";
import { useOwnerSearchQuery } from "@/src/features/context/OwnerSearchContext";
import { usePendingOwnerRequests } from "@/src/features/hooks/usePendingOwnerRequests";
import { getOwnerMonthlyRevenue } from "@/src/services/ownerWalletService";
import { useMawsemProfile } from "@/src/features/hooks/useMawsemProfile";
import { useMawsemLevels } from "@/src/features/hooks/useMawsemLevels";
import { useWishlistToggle } from "@/src/features/hooks/useWishlistToggle";
import WishlistPickerPopup from "@/src/components/shared/WishlistPickerPopup";
import { LocationPicker } from "@/src/features/components/shared/LocationPicker";
import { PlanCalendar } from "@/src/features/components/shared/PlanCalendar";
import { GuestRow } from "@/src/features/components/shared/GuestRow";
import { searchProperties } from "@/src/app/renter/propertyService";
import { mapApiPropertyToWishlistItem } from "@/src/lib/mapApiPropertyToWishlistItem";
import { useProfile } from "@/src/features/hooks/useProfile";
import { excludeCurrentOwnerProperties } from "@/src/lib/propertyOwnership";

const DEFAULT_AVATAR_URL = "/images/profileInfo.jpg";

function formatShortDate(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatCompactEgp(amount: number): string {
  if (amount >= 1000) return `${(amount / 1000).toFixed(1)}k`;
  return amount.toLocaleString();
}

function PropertyCard({ property }: { property: WishlistItem }) {
  const router = useRouter();
  const { wishlisted, showPicker, openPicker, closePicker } = useWishlistToggle(property.id);

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    openPicker();
  };

  return (
    <div
      onClick={() => router.push(`/owner/stay/property/${property.id}`)}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group border border-gray-100 cursor-pointer"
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
        {property.badge && (
          <span className="absolute bottom-3 left-3 bg-[#1B2A41] text-white text-[9px] font-bold px-2 py-1 rounded tracking-wider uppercase">
            {property.badge}
          </span>
        )}
        <button
          onClick={handleWishlistClick}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow-sm cursor-pointer"
        >
          <Heart
            className="w-4 h-4"
            style={{
              fill: wishlisted ? "#C5A572" : "transparent",
              color: wishlisted ? "#C5A572" : "#1A1A1A",
            }}
          />
        </button>
      </div>
      {showPicker && (
        <WishlistPickerPopup
          propertyId={property.id}
          propertyTitle={property.title}
          onClose={closePicker}
        />
      )}
      <div className="p-3.5">
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-semibold text-[#1A1A1A] text-sm">
            {property.title}
          </h3>
          {property.rating > 0 && (
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-[#C5A572] text-[#C5A572]" />
              <span className="text-xs font-semibold text-[#1A1A1A]">
                {property.rating.toFixed(1)}
              </span>
            </div>
          )}
        </div>
        <p className="text-[#5E6470] text-xs flex items-center gap-1.5 mb-3">
          <MapPin className="w-3.5 h-3.5 text-[#C5A572]" />
          {property.location}
        </p>
        <div className="flex items-center justify-between pt-2 border-t border-gray-50">
          <div>
            <span className="text-[#1A1A1A] font-bold text-sm">
              EGP {property.price.toLocaleString()}
            </span>
            <span className="text-[#5E6470] text-xs"> / night</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#5E6470]">
            <Bed className="w-4 h-4" />
            <span className="text-xs font-medium">{property.beds} Beds</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OwnerDashboardPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "beachfront" | "pool">("all");
  const {
    requests,
    isLoading: isRequestsLoading,
    error: requestsError,
    approve: approveRequest,
    reject: declineRequest,
  } = usePendingOwnerRequests();
  // Owner's own portfolio — used only for the "Properties" stat tile below,
  // never for the browse grid (that must show properties available to rent,
  // same as Broker/Renter — see useHomeProperties below).
  const { properties } = useOwnerProperties();
  // Same shared discovery feed Broker and Renter dashboards use: real
  // GET /properties?limit=9&page=1 results, already filtered to exclude the
  // logged-in user's own listings (excludeCurrentOwnerProperties, keyed off
  // the authenticated profile id — see useHomeProperties.ts).
  const { items: rentableProperties, isLoading, error } = useHomeProperties(9);
  const searchQuery = useOwnerSearchQuery();
  const [heroLocation, setHeroLocation] = useState("");
  const [heroDates, setHeroDates] = useState("");
  const [heroGuests, setHeroGuests] = useState("");

  const [mounted, setMounted] = useState(false);
  const { profile } = useProfile();

  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [isDatesOpen, setIsDatesOpen] = useState(false);
  const datesRef = useRef<HTMLDivElement>(null);
  const datesPopoverRef = useRef<HTMLDivElement>(null);
  const [datesPos, setDatesPos] = useState<{ top: number; left: number } | null>(null);

  const [guestsCount, setGuestsCount] = useState(0);
  const [isGuestsOpen, setIsGuestsOpen] = useState(false);
  const guestsRef = useRef<HTMLDivElement>(null);
  const guestsPopoverRef = useRef<HTMLDivElement>(null);
  const [guestsPos, setGuestsPos] = useState<{ top: number; left: number } | null>(null);

  const [liveResults, setLiveResults] = useState<WishlistItem[]>([]);
  const [isLiveLoading, setIsLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [isResultsBarOpen, setIsResultsBarOpen] = useState(false);

  const searchBarRef = useRef<HTMLDivElement>(null);
  const resultsBarPopoverRef = useRef<HTMLDivElement>(null);
  const [resultsBarPos, setResultsBarPos] = useState<{ top: number; left: number; width: number } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSearchSubmit = () => {
    const params = new URLSearchParams();
    if (heroLocation.trim()) {
      params.set("q", heroLocation.trim());
      params.set("location", heroLocation.trim());
    }
    if (heroDates.trim()) params.set("dates", heroDates.trim());
    if (heroGuests.trim()) params.set("guests", heroGuests.trim());
    router.push(`/owner/stay/search?${params.toString()}`);
  };

  useEffect(() => {
    const hasLoc = heroLocation.trim().length > 0;
    const hasDates = heroDates.trim().length > 0;
    const hasGuests = heroGuests.trim().length > 0;

    if (!hasLoc && !hasDates && !hasGuests) {
      setIsResultsBarOpen(false);
      setLiveResults([]);
      setIsLiveLoading(false);
      setLiveError(null);
      return;
    }

    let cancelled = false;
    setIsLiveLoading(true);
    setLiveError(null);
    setIsResultsBarOpen(true);
    setIsDatesOpen(false);
    setIsGuestsOpen(false);

    const timer = setTimeout(() => {
      const params: Record<string, string | number | boolean> = { limit: 6 };
      if (hasLoc) params.compound = heroLocation.trim();
      if (hasGuests) params.guests = heroGuests.trim();

      searchProperties(params)
        .then((res) => {
          if (cancelled) return;
          const rawList = Array.isArray(res.data) ? res.data : (res.data?.data ?? []);
          const visible = excludeCurrentOwnerProperties(rawList as any[], profile?.id);
          const mapped = visible.map(mapApiPropertyToWishlistItem);
          setLiveResults(mapped);
        })
        .catch(() => {
          if (cancelled) return;
          setLiveError("Failed to fetch properties.");
          setLiveResults([]);
        })
        .finally(() => {
          if (!cancelled) setIsLiveLoading(false);
        });
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [heroLocation, heroDates, heroGuests, profile?.id]);

  useLayoutEffect(() => {
    if (!isDatesOpen && !isGuestsOpen && !isResultsBarOpen) return;

    const updatePositions = () => {
      if (isDatesOpen && datesRef.current) {
        const rect = datesRef.current.getBoundingClientRect();
        setDatesPos({ top: rect.bottom + 8, left: rect.left });
      }
      if (isGuestsOpen && guestsRef.current) {
        const rect = guestsRef.current.getBoundingClientRect();
        setGuestsPos({ top: rect.bottom + 8, left: Math.max(16, rect.right - 280) });
      }
      if (isResultsBarOpen && searchBarRef.current) {
        const rect = searchBarRef.current.getBoundingClientRect();
        setResultsBarPos({ top: rect.bottom + 12, left: rect.left, width: rect.width });
      }
    };

    updatePositions();

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (isDatesOpen) {
        const insideTrigger = datesRef.current && datesRef.current.contains(target);
        const insidePopover = datesPopoverRef.current && datesPopoverRef.current.contains(target);
        if (!insideTrigger && !insidePopover) {
          setIsDatesOpen(false);
        }
      }
      if (isGuestsOpen) {
        const insideTrigger = guestsRef.current && guestsRef.current.contains(target);
        const insidePopover = guestsPopoverRef.current && guestsPopoverRef.current.contains(target);
        if (!insideTrigger && !insidePopover) {
          setIsGuestsOpen(false);
        }
      }
      if (isResultsBarOpen) {
        const insideSearchBar = searchBarRef.current && searchBarRef.current.contains(target);
        const insideResultsPopover = resultsBarPopoverRef.current && resultsBarPopoverRef.current.contains(target);
        if (!insideSearchBar && !insideResultsPopover) {
          setIsResultsBarOpen(false);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("resize", updatePositions);
    window.addEventListener("scroll", updatePositions, true);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("resize", updatePositions);
      window.removeEventListener("scroll", updatePositions, true);
    };
  }, [isDatesOpen, isGuestsOpen, isResultsBarOpen]);

  const handleSelectDate = (date: Date) => {
    if (!checkIn || (checkIn && checkOut)) {
      setCheckIn(date);
      setCheckOut(null);
      setHeroDates("");
    } else if (checkIn && !checkOut) {
      if (date < checkIn) {
        setCheckIn(date);
        setCheckOut(null);
        setHeroDates("");
      } else {
        setCheckOut(date);
        const formatted = `${formatShortDate(checkIn)} - ${formatShortDate(date)}`;
        setHeroDates(formatted);
        setIsDatesOpen(false);
      }
    }
  };

  const handleGuestChange = (count: number) => {
    setGuestsCount(count);
    setHeroGuests(count > 0 ? String(count) : "");
  };

  const [monthlyRevenue, setMonthlyRevenue] = useState<number | null>(null);
  const [revenueLoading, setRevenueLoading] = useState(true);

  const {
    profile: mawsemProfile,
    isLoading: isMawsemProfileLoading,
    error: mawsemProfileError,
    refetch: refetchMawsemProfile,
  } = useMawsemProfile();
  const { levels: mawsemLevels } = useMawsemLevels();

  const currentMawsemLevel = mawsemLevels.find((l) => l.level === mawsemProfile?.level);
  const nextMawsemLevel = mawsemLevels.find((l) => l.level === (mawsemProfile?.level ?? 0) + 1);
  const mawsemStars = mawsemProfile?.stars ?? 0;
  const mawsemStarsToNext = mawsemProfile?.stars_to_next ?? 0;
  const mawsemProgressPct = mawsemProfile?.next_threshold
    ? Math.min(100, Math.round((mawsemStars / mawsemProfile.next_threshold) * 100))
    : 0;
  const isMawsemEmpty = !isMawsemProfileLoading && !mawsemProfileError && !mawsemProfile;

  useEffect(() => {
    let cancelled = false;
    setRevenueLoading(true);
    getOwnerMonthlyRevenue()
      .then((amount) => {
        if (!cancelled) setMonthlyRevenue(amount);
      })
      .catch(() => {
        if (!cancelled) setMonthlyRevenue(null);
      })
      .finally(() => {
        if (!cancelled) setRevenueLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Same filter predicate the Broker Dashboard already uses for this exact
  // shared property shape (WishlistItem has no `tags` array — `badge`/`pool`
  // are the only real signals available).
  const filteredProperties = rentableProperties.filter((p) => {
    if (filter === "all") return true;
    if (filter === "beachfront") return p.badge === "Chalet";
    if (filter === "pool") return p.pool === true;
    return true;
  });

  const searchedProperties = filteredProperties.filter(
    (p) =>
      searchQuery.trim() === "" ||
      p.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const handleApprove = (id: string) => {
    void approveRequest(id);
  };

  const handleDecline = (id: string) => {
    void declineRequest(id);
  };

  const previewRequests = requests.slice(0, 3);

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] owner-dashboard w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .owner-dashboard { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-white" />

        <div className="relative w-full h-[480px] sm:h-[340px] overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=1400&q=80"
            alt="Mediterranean Coast"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#1B2A41]/40" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 gap-2 pb-4">
            <h1 className="text-white text-[28px] sm:text-[40px] font-bold drop-shadow-lg tracking-wide">
              Find Your Coast
            </h1>
            <p className="text-white/90 text-[13px] max-w-2xl leading-relaxed hidden sm:block">
              Experience the Mediterranean like never before. Exclusive
              villas, curated stays, and seamless luxury.
            </p>
            {/* Search Bar inside hero */}
            <div ref={searchBarRef} className="w-full max-w-[780px] bg-white rounded-[16px] shadow-xl px-2 py-2 flex flex-col sm:flex-row sm:items-center mt-3">
              <div className="flex flex-col gap-0.5 flex-1 px-3 sm:px-5 border-b sm:border-b-0 sm:border-r border-gray-100 py-2 sm:py-0">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C5A572]" />
                  <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#1B2A41]">
                    Location
                  </span>
                </div>
                <LocationPicker
                  value={heroLocation}
                  onChange={setHeroLocation}
                  onSelect={(loc) => setHeroLocation(loc)}
                  placeholder="Where to?"
                />
              </div>
              <div ref={datesRef} className="relative flex flex-col gap-0.5 flex-1 px-3 sm:px-5 border-b sm:border-b-0 sm:border-r border-gray-100 py-2 sm:py-0">
                <div
                  className="cursor-pointer"
                  onClick={() => {
                    setIsDatesOpen((prev) => !prev);
                    setIsGuestsOpen(false);
                    setIsResultsBarOpen(false);
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#C5A572]" />
                    <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#1B2A41]">
                      Dates
                    </span>
                  </div>
                  <div className="text-[13px] font-medium text-[#1A1A1A] py-1 cursor-pointer select-none truncate font-sans">
                    {heroDates || <span className="text-[#5E6470]/60">Add dates</span>}
                  </div>
                </div>

                {isDatesOpen && mounted && datesPos && createPortal(
                  <div
                    ref={datesPopoverRef}
                    style={{
                      position: "fixed",
                      top: datesPos.top,
                      left: datesPos.left,
                    }}
                    className="z-50 bg-white rounded-2xl shadow-lg border border-gray-100 p-4 w-[320px] max-w-[calc(100vw-32px)]"
                  >
                    <PlanCalendar
                      checkIn={checkIn}
                      checkOut={checkOut}
                      onSelectDate={handleSelectDate}
                    />
                  </div>,
                  document.body
                )}
              </div>
              <div ref={guestsRef} className="relative flex flex-col gap-0.5 flex-1 px-3 sm:px-5 py-2 sm:py-0">
                <div
                  className="cursor-pointer"
                  onClick={() => {
                    setIsGuestsOpen((prev) => !prev);
                    setIsDatesOpen(false);
                    setIsResultsBarOpen(false);
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#C5A572]" />
                    <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#1B2A41]">
                      Guests
                    </span>
                  </div>
                  <div className="text-[13px] font-medium text-[#1A1A1A] py-1 cursor-pointer select-none truncate font-sans">
                    {guestsCount > 0 ? (
                      `${guestsCount} ${guestsCount === 1 ? "guest" : "guests"}`
                    ) : (
                      <span className="text-[#5E6470]/60">Add guests</span>
                    )}
                  </div>
                </div>

                {isGuestsOpen && mounted && guestsPos && createPortal(
                  <div
                    ref={guestsPopoverRef}
                    style={{
                      position: "fixed",
                      top: guestsPos.top,
                      left: guestsPos.left,
                    }}
                    className="z-50 bg-white rounded-2xl shadow-lg border border-gray-100 p-4 w-[280px] max-w-[calc(100vw-32px)]"
                  >
                    <GuestRow
                      label="Guests"
                      value={guestsCount}
                      onDecrement={() => handleGuestChange(Math.max(0, guestsCount - 1))}
                      onIncrement={() => handleGuestChange(guestsCount + 1)}
                      decrementDisabled={guestsCount === 0}
                    />
                  </div>,
                  document.body
                )}
              </div>
              <button
                type="button"
                onClick={handleSearchSubmit}
                className="bg-[#1A1A1A] text-white px-6 py-3.5 rounded-[12px] text-[14px] font-semibold flex items-center justify-center gap-2 hover:bg-[#2A2A2A] transition-colors shrink-0 font-sans cursor-pointer w-full sm:w-auto mt-1 sm:mt-0"
              >
                <Search className="w-4 h-4" /> Search
              </button>
            </div>

            {/* Live Results Bar Portal */}
            {isResultsBarOpen && mounted && resultsBarPos && createPortal(
              <div
                ref={resultsBarPopoverRef}
                style={{
                  position: "fixed",
                  top: resultsBarPos.top,
                  left: resultsBarPos.left,
                  width: resultsBarPos.width,
                }}
                className="bg-white rounded-2xl shadow-xl border border-gray-100 p-4 max-h-[420px] overflow-y-auto z-30 font-sans text-left"
              >
                {isLiveLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="bg-gray-100 rounded-2xl h-56 animate-pulse" />
                    ))}
                  </div>
                ) : liveError || liveResults.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#F0EDE8] p-6 flex flex-col items-center justify-center text-center">
                    <div className="w-12 h-12 rounded-full bg-[#F5F3EF] flex items-center justify-center mb-3">
                      <SearchX className="w-6 h-6 text-[#9CA3AF] stroke-[1.5]" />
                    </div>
                    <h3 className="text-sm font-bold text-[#1A1A1A] mb-1">
                      No properties match your search
                    </h3>
                    <p className="text-xs text-[#6B7280]">
                      Try adjusting your location, dates, or guest count.
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {liveResults.map((item) => (
                        <PropertyCard key={item.id} property={item} />
                      ))}
                    </div>
                    <div className="pt-3 mt-3 border-t border-gray-100 flex justify-end">
                      <button
                        onClick={handleSearchSubmit}
                        className="text-xs font-bold text-[#C5A572] hover:text-[#b08e5e] flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        See all results <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>,
              document.body
            )}
          </div>
        </div>

        <div className="w-full px-4 sm:px-8 pb-8 pt-4">
          {/* Wave Rider */}
          <div
            onClick={() => router.push("/owner/stay/mawsem")}
            className="relative overflow-hidden bg-[#1B2A41] rounded-[24px] p-4 sm:p-6 mb-6 border border-white/5 shadow-md flex flex-col gap-4 cursor-pointer"
          >
            <div className="absolute -right-20 top-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-white/[0.04] border border-white/[0.08] pointer-events-none" />
            <div className="relative z-10 flex justify-between items-center w-full">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-[42px] h-[42px] sm:w-[48px] sm:h-[48px] rounded-[14px] bg-gradient-to-br
                 from-[#0EA5E9] to-[#22D3EE] flex items-center 
                 justify-center shrink-0 shadow-md">
                  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 sm:w-6 sm:h-6 text-white">
                    <path
                      d="M2 12c3-2 5 2 8 0s5-2 8 0 4-1 6-2M2 16c3-2 5 2 8 0s5-2 8 0 4-1 6-2M2 8c3-2 5 2 8 0s5-2 8 0 4-1 6-2"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                {isMawsemProfileLoading ? (
                  <div className="flex flex-col gap-1.5">
                    <div className="h-[19px] w-32 bg-white/10 rounded animate-pulse" />
                    <div className="h-[13px] w-24 bg-white/10 rounded animate-pulse" />
                  </div>
                ) : mawsemProfileError ? (
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-white text-[17px] sm:text-[19px] font-bold tracking-tight">Al Mawsem</h3>
                    <p className="text-red-300 text-[12px] sm:text-[13px] font-medium">{mawsemProfileError}</p>
                  </div>
                ) : isMawsemEmpty ? (
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-white text-[17px] sm:text-[19px] font-bold tracking-tight">Al Mawsem</h3>
                    <p className="text-white/50 text-[12px] sm:text-[13px] font-medium">
                      Join to start earning stars
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-white text-[17px] sm:text-[19px] font-bold tracking-tight">
                      {currentMawsemLevel?.name ?? "Al Mawsem"}
                    </h3>
                    <p className="text-[#38BDF8] text-[12px] sm:text-[13px] font-semibold">
                      {mawsemStars} ★ this season
                    </p>
                  </div>
                )}
              </div>
              <button
                onClick={() => router.push("/owner/stay/mawsem")}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-colors"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>
            <div className="relative z-10 w-full">
              <div className="h-[7px] bg-white/10 rounded-full overflow-hidden w-full">
                <div
                  className="h-full bg-gradient-to-r from-[#C5A572] to-[#D4AF37] rounded-full transition-all"
                  style={{
                    width: `${isMawsemProfileLoading || mawsemProfileError || isMawsemEmpty ? 0 : mawsemProgressPct}%`,
                  }}
                />
              </div>
            </div>
            <div className="relative z-10 flex justify-between items-center w-full">
              {isMawsemProfileLoading ? (
                <div className="h-[12.5px] w-40 bg-white/10 rounded animate-pulse" />
              ) : mawsemProfileError ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    refetchMawsemProfile();
                  }}
                  className="text-white/60 text-[12px] sm:text-[12.5px] font-medium hover:text-white transition-colors cursor-pointer"
                >
                  Try again
                </button>
              ) : isMawsemEmpty ? (
                <p className="text-white/60 text-[12px] sm:text-[12.5px] font-medium">No Mawsem data yet</p>
              ) : nextMawsemLevel ? (
                <p className="text-white/60 text-[12px] sm:text-[12.5px] font-medium">
                  {mawsemStarsToNext} ★ to {nextMawsemLevel.name}
                </p>
              ) : (
                <p className="text-white/60 text-[12px] sm:text-[12.5px] font-medium">Top level reached</p>
              )}
            </div>
          </div>

          {/* Book with Confidence */}
          <div
            className="relative rounded-[24px] overflow-hidden mb-6 h-auto sm:h-[150px] flex items-center px-4 sm:px-8 py-5 sm:py-0 shadow-md border border-[#C5A572]/20"
            style={{
              background:
                "linear-gradient(135deg, #816639 0%, #A28755 50%, #C3A978 100%)",
            }}
          >
            <div className="absolute right-0 top-0 bottom-0 w-1/2 overflow-hidden pointer-events-none">
              <div className="absolute -right-8 top-1/2 -translate-y-1/2 w-56 h-56 rounded-full bg-white/5 border border-white/10" />
              <div className="absolute -right-24 top-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-white/5 border border-white/5" />
              <div className="absolute -right-44 top-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-[#12233E]/3 border border-[#12233E]/5" />
            </div>
            <div className="relative z-10">
              <h2 className="text-[#12233E] text-[20px] sm:text-[24px] font-bold leading-tight tracking-tight">
                Book with
                <br />
                Confidence
              </h2>
              <p className="text-[#12233E]/85 text-[13px] sm:text-[14.5px] mt-1.5 font-medium max-w-sm">
                Secure payments, verified properties.
              </p>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {(["all", "beachfront", "pool"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-full text-sm font-semibold capitalize transition-colors whitespace-nowrap shrink-0 ${
                  filter === f
                    ? "bg-[#1B2A41] text-white"
                    : "bg-white text-[#5E6470] hover:bg-gray-100"
                }`}
              >
                {f === "all" ? "All" : f}
              </button>
            ))}
          </div>

          {searchQuery.trim() !== "" && (
            <p className="text-[#5E6470] text-sm mb-3">
              Showing results for{" "}
              <span className="text-[#1A1A1A] font-medium">
                &quot;{searchQuery.trim()}&quot;
              </span>
            </p>
          )}

          {/* Properties Grid */}
          {isLoading && (
            <p className="text-[#5E6470] text-sm mb-5">Loading your properties...</p>
          )}
          {error && !isLoading && (
            <p className="text-[#D64545] text-sm mb-5">Couldn&apos;t load properties: {error}</p>
          )}
          {!isLoading && !error && searchedProperties.length === 0 && (
            <p className="text-[#5E6470] text-sm mb-5">
              No properties match &quot;{searchQuery.trim()}&quot;.
            </p>
          )}
          {!isLoading && !error && searchedProperties.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
              {searchedProperties.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          )}

          {/* Exclusive Partnership + Cyan Retreat */}
     <div className="flex gap-4 mb-5">
              <div className="relative rounded-2xl overflow-hidden flex-[1.5] h-56 shadow-sm group">
              <img
                src="https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80"
                alt="Marassi Marina"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A41]/95 via-[#1B2A41]/55 to-transparent" />
              <div className="absolute inset-0 p-6 flex flex-col justify-end">
                <p className="text-[#C5A572] text-[10px] font-bold tracking-[0.2em] mb-2 uppercase">
                  Exclusive Partnership
                </p>
                <h3 className="text-white font-bold text-xl leading-tight mb-2">
                  Marassi Marina
                  <br />
                  Residences
                </h3>
                <p className="text-white/60 text-xs leading-relaxed mb-4 max-w-sm">
                  Access the most prestigious yachts and penthouse suites with
                  our concierge-level property management services.
                </p>
                <Link
                  href="/owner/search"
                  className="inline-block self-start border border-[#C5A572] text-[#C5A572] text-xs font-semibold px-5 py-2.5 rounded-full hover:bg-[#C5A572] hover:text-[#1B2A41] transition-colors"
                >
                  Explore Luxury Collection
                </Link>
              </div>
            </div>
            {/* <div className="flex-1 flex flex-col">
              <PropertyCard property={cyanRetreat} />
            </div> */}
          </div>

          {/* Your dashboard stats */}
          <div className="mb-6">
            <h2 className="text-[#1A1A1A] font-bold text-lg mb-4">
              Your dashboard
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 text-center">
                <p className="text-[#1B2A41] font-bold text-3xl mb-1">
                  {properties.filter((p) => p.status !== "deleted").length}
                </p>
                <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wider">
                  Properties
                </p>
              </div>
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 text-center">
                <p className="text-[#1B2A41] font-bold text-3xl mb-1">—</p>
                <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wider">
                  Active Bookings
                </p>
              </div>
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 text-center">
                <p className="text-[#1B2A41] font-bold text-3xl mb-1">
                  {revenueLoading ? "…" : formatCompactEgp(monthlyRevenue ?? 0)}
                </p>
                <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wider">
                  EGP / Month
                </p>
              </div>
            </div>
          </div>

          {/* List a new property */}
          <div
            className="mb-8 rounded-2xl px-6 py-5 flex items-center justify-between cursor-pointer shadow-md hover:opacity-95 transition-opacity"
            style={{
              background:
                "linear-gradient(135deg, #816639 0%, #A28755 50%, #C3A978 100%)",
            }}
            onClick={() => router.push("/owner/properties/new")}
          >
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-[#12233E]/10 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-[#12233E]" />
              </div>
              <div>
                <p className="text-[#12233E] text-sm font-bold mb-0.5">
                  List a new property
                </p>
                <p className="text-[#12233E]/70 text-xs">
                  Reach thousands of verified renters
                </p>
              </div>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#12233E] flex items-center justify-center shrink-0 text-white text-lg font-bold">
              +
            </div>
          </div>

          {/* Pending Requests */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[#1A1A1A] font-bold text-lg">
                Pending Requests
              </h2>
              <Link
                href="/owner/requests"
                className="text-[#C5A572] text-sm font-semibold hover:underline"
              >
                View all · {requests.length}
              </Link>
            </div>
            {isRequestsLoading ? (
              <p className="text-[#5E6470] text-sm">Loading pending requests...</p>
            ) : requestsError ? (
              <p className="text-[#D64545] text-sm">
                Couldn&apos;t load pending requests: {requestsError}
              </p>
            ) : previewRequests.length === 0 ? (
              <div className="bg-white rounded-2xl px-6 py-8 text-center border border-gray-100">
                <p className="text-[#5E6470] text-sm">
                  No pending requests right now.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {previewRequests.map((req) => {
                 console.log("Request:", req);
  console.log("guestAvatar:", req.guestAvatar);
                return(
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl px-6 py-4 shadow-sm border border-gray-100 flex items-center justify-between"
                  >
                    <Link
                      href={`/owner/requests/${req.id}`}
                      className="flex items-center gap-3 min-w-0"
                    >
                      <img
                        src={req.guestAvatar || DEFAULT_AVATAR_URL}
                        alt={req.guestName}
                        className="w-11 h-11 rounded-full object-cover"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DEFAULT_AVATAR_URL;

                        }}
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-semibold text-[#1A1A1A]">
                            {req.guestName}
                          </p>
                          {req.rating !== undefined && (
                            <>
                              <Star className="w-3 h-3 fill-[#C5A572] text-[#C5A572]" />
                              <span className="text-xs font-semibold text-[#5E6470]">
                                {req.rating}
                              </span>
                            </>
                          )}
                        </div>
                        <p className="text-xs text-[#5E6470]">
                          {req.propertyName} · {req.dateRange} · {req.guestsInfo}
                        </p>
                      </div>
                    </Link>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleApprove(req.id)}
                        className="flex items-center gap-1.5 bg-[#1B7A43] text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-[#166135] transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => handleDecline(req.id)}
                        className="flex items-center gap-1.5 border border-[#D64545] text-[#D64545] text-xs font-semibold px-4 py-2 rounded-full hover:bg-[#D64545]/10 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Decline
                      </button>
                    </div>
                  </div>
                
)})
  }  </div>
              
                )}
          </div>

          {/* Portfolio Insights */}
          <div
            className="mb-8 bg-[#1B2A41] rounded-2xl px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-[#243652] transition-colors"
            onClick={() => router.push("/owner/Portfolio")}
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#C5A572]/20 flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5 text-[#C5A572]" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold mb-0.5">
                  Portfolio Insights
                </p>
                <p className="text-white/40 text-xs">Compare all properties</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-white/40 shrink-0" />
          </div>

          {/* Footer */}
          <div className="text-center py-6">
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
  );
}