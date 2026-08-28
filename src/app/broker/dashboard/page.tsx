"use client";

import { useEffect, useState, useRef, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";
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
  Gift,
  Share2,
  Copy,

  Heart,
} from "lucide-react";
import Link from "next/link";

import { searchProperties } from "@/src/app/renter/propertyService";
import { mapApiPropertyToWishlistItem } from "@/src/lib/mapApiPropertyToWishlistItem";
import type { WishlistItem } from "@/src/lib/wishlistStore";
import { formatShortDate } from "@/src/lib/utils";
import { useMawsemProfile } from "@/src/features/hooks/useMawsemProfile";
import { useMawsemLevels } from "@/src/features/hooks/useMawsemLevels";
import { useWishlistToggle } from "@/src/features/hooks/useWishlistToggle";
import WishlistPickerPopup from "@/src/components/shared/WishlistPickerPopup";
import { useBrokerDashboard } from "@/src/features/hooks/useBrokerData";
import { LocationPicker } from "@/src/features/components/shared/LocationPicker";
import { PlanCalendar } from "@/src/features/components/shared/PlanCalendar";
import { GuestRow } from "@/src/features/components/shared/GuestRow";

// checkOutDate is only present when the backend actually returned one — the
// range is never fabricated, it just collapses to the single check-in date.
function formatCheckInDates(checkInStr: string, checkOutStr?: string): string {
  const start = new Date(checkInStr);
  if (Number.isNaN(start.getTime())) return checkInStr;
  const startLabel = formatShortDate(start);
  if (!checkOutStr) return startLabel;
  const end = new Date(checkOutStr);
  if (Number.isNaN(end.getTime())) return startLabel;
  return `${startLabel} – ${formatShortDate(end)}`;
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
      onClick={() => router.push(`/broker/property/${property.id}`)}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group border border-gray-100 cursor-pointer"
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
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-[#C5A572] text-[#C5A572]" />
            <span className="text-xs font-semibold text-[#1A1A1A]">
              {property.rating.toFixed(1)}
            </span>
          </div>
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

export default function BrokerDashboardPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "beachfront" | "pool">("all");
  const [copied, setCopied] = useState(false);
  const [heroLocation, setHeroLocation] = useState("");
  const [heroDates, setHeroDates] = useState("");
  const [heroGuests, setHeroGuests] = useState("");

  const [mounted, setMounted] = useState(false);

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
    router.push(`/broker/search?${params.toString()}`);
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
          const mapped = rawList.map(mapApiPropertyToWishlistItem);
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
  }, [heroLocation, heroDates, heroGuests]);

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

  const [rawProperties, setRawProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const {
    profile: mawsemProfile,
    isLoading: isMawsemProfileLoading,
    error: mawsemProfileError,
    refetch: refetchMawsemProfile,
  } = useMawsemProfile();
  const { levels: mawsemLevels } = useMawsemLevels();

  const {
    dashboard: brokerDashboard,
    isLoading: isCheckInsLoading,
    error: checkInsError,
    refetch: refetchCheckIns,
  } = useBrokerDashboard();
  const upcomingCheckIns = brokerDashboard?.upcomingCheckIns ?? [];

  const currentMawsemLevel = mawsemLevels.find((l) => l.level === mawsemProfile?.level);
  const nextMawsemLevel = mawsemLevels.find((l) => l.level === (mawsemProfile?.level ?? 0) + 1);
  const mawsemStars = mawsemProfile?.stars ?? 0;
  const mawsemStarsToNext = mawsemProfile?.stars_to_next ?? 0;
  const mawsemProgressPct = mawsemProfile?.next_threshold
    ? Math.min(100, Math.round((mawsemStars / mawsemProfile.next_threshold) * 100))
    : 0;
  const isMawsemEmpty = !isMawsemProfileLoading && !mawsemProfileError && !mawsemProfile;

  useEffect(() => {
    async function loadProperties() {
      try {
        setLoading(true);
        const res = await searchProperties({ limit: 9, page: 1 });
        const raw: any[] = Array.isArray(res.data)
          ? res.data
          : Array.isArray((res.data as any)?.data)
            ? (res.data as any).data
            : [];
        setRawProperties(raw);
      } catch (err) {
        console.error("Failed to load properties:", err);
        setError("Could not load properties.");
      } finally {
        setLoading(false);
      }
    }
    loadProperties();
  }, []);

  const items = rawProperties.map(mapApiPropertyToWishlistItem);

  const filteredProperties = items.filter((p) => {
    if (filter === "all") return true;
    if (filter === "beachfront") return p.badge === "Chalet";
    if (filter === "pool") return p.pool === true;
    return true;
  });

  const cyanRetreat = items[6] ?? items[0] ?? null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText("SAHELY-BRK-2026");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] broker-dashboard">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .broker-dashboard { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        .animate-pulse-subtle { animation: pulse-subtle 2s infinite; }
        @keyframes pulse-subtle {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.85; }
        }
      `}</style>

      {/* Responsive Broker Sidebar */}
      <BrokerSidebar />

      <div className="flex-1 flex flex-col min-w-0 md:ml-[260px] pt-16 md:pt-0">
        {/* Top bar */}
        <Navbar bgColor="bg-white" />

        {/* Hero banner */}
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
          {/* Wave Rider Card */}
          <div
            onClick={() => router.push("/broker/mawsem")}
            className="relative overflow-hidden bg-[#1B2A41] rounded-[24px] p-4 sm:p-6 mb-6 border border-white/5 shadow-md flex flex-col gap-4 cursor-pointer"
          >
            <div className="absolute -right-20 top-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-white/[0.04] border border-white/[0.08] pointer-events-none" />
            <div className="relative z-10 flex justify-between items-center w-full">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-[42px] h-[42px] sm:w-[48px] sm:h-[48px] rounded-[14px] bg-gradient-to-br from-[#0EA5E9] to-[#22D3EE] flex items-center justify-center shrink-0 shadow-md">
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
                onClick={() => router.push("/broker/mawsem")}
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

          {/* Book with Confidence Banner */}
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
                className={`px-4 py-2 rounded-full text-sm font-semibold capitalize transition-all whitespace-nowrap shrink-0 ${
                  filter === f
                    ? "bg-[#1B2A41] text-white shadow-sm"
                    : "bg-white text-[#5E6470] hover:bg-gray-50 border border-gray-100"
                }`}
              >
                {f === "all" ? "All" : f}
              </button>
            ))}
          </div>

          {/* Properties Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
                  <div className="h-40 bg-gray-200" />
                  <div className="p-3.5 space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-3 bg-gray-200 rounded w-2/3 mt-3" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2 mb-5">
              <p className="text-sm text-red-500">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="text-xs text-[#C5A572] font-semibold hover:underline cursor-pointer"
              >
                Try again
              </button>
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-sm text-[#5E6470] mb-5">
              No properties found.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
              {filteredProperties.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          )}

          {/* Exclusive Partnership banner + Cyan Retreat */}
          <div className="flex flex-col lg:flex-row gap-4 mb-8">
            <div className="relative rounded-2xl overflow-hidden w-full lg:flex-[1.5] h-56 shadow-sm group">
              <img
                src="https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80"
                alt="Marassi Marina"
                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700"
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
                  href="/broker/search"
                  className="inline-block self-start border border-[#C5A572] text-[#C5A572] text-xs font-semibold px-5 py-2.5 rounded-full hover:bg-[#C5A572] hover:text-[#1B2A41] transition-colors"
                >
                  Explore Luxury Collection
                </Link>
              </div>
            </div>
       
          </div>

          {/* Your Dashboard Section */}
          <div className="mb-8">
            <h2 className="text-[#1A1A1A] font-bold text-lg mb-4">
              Your dashboard
            </h2>

            {/* Refer an owner promo block */}
            <div
              onClick={() => router.push("/broker/refer")}
              className="bg-white rounded-2xl p-4 mb-4 border border-gray-100 flex items-center justify-between shadow-sm cursor-pointer hover:shadow-md transition-shadow group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#C5A572]/10 flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5 text-[#C5A572]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1A1A1A] group-hover:text-[#C5A572] transition-colors">
                    Refer an owner, earn 50 ★
                  </p>
                  <p className="text-xs text-[#5E6470]">
                    When their property is listed & approved
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </div>

            {/* Metrics cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 text-center hover:scale-[1.01] transition-transform">
                <p className="text-[#1B2A41] font-bold text-3.5xl mb-1 tracking-tight">18.2k</p>
                <p className="text-[#5E6470] text-[11px] font-bold uppercase tracking-wider">
                  Total views
                </p>
              </div>
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 text-center hover:scale-[1.01] transition-transform">
                <p className="text-[#1B2A41] font-bold text-3.5xl mb-1 tracking-tight">51</p>
                <p className="text-[#5E6470] text-[11px] font-bold uppercase tracking-wider">
                  Listings
                </p>
              </div>
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 text-center hover:scale-[1.01] transition-transform">
                <p className="text-[#E25C3D] font-bold text-3.5xl mb-1 tracking-tight">2</p>
                <p className="text-[#5E6470] text-[11px] font-bold uppercase tracking-wider">
                  New req.
                </p>
              </div>
            </div>
          </div>

          {/* Upcoming Check-ins section */}
          <div className="mb-8">
            <h2 className="text-[#1A1A1A] font-bold text-lg mb-4">
              Upcoming Check-ins
            </h2>
            {isCheckInsLoading ? (
              <div className="flex flex-col gap-3">
                {[...Array(2)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl px-6 py-4 shadow-sm border border-gray-100 flex items-center gap-3 animate-pulse"
                  >
                    <div className="w-11 h-11 rounded-xl bg-gray-200 shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-gray-200 rounded w-1/3" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : checkInsError ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2">
                <p className="text-sm text-red-500">{checkInsError}</p>
                <button
                  onClick={refetchCheckIns}
                  className="text-xs text-[#C5A572] font-semibold hover:underline cursor-pointer"
                >
                  Try again
                </button>
              </div>
            ) : upcomingCheckIns.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-sm text-[#5E6470]">
                No upcoming check-ins.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {upcomingCheckIns.map((checkin) => {
                  const metaParts = [
                    checkin.guestName,
                    formatCheckInDates(checkin.date, checkin.checkOutDate),
                  ].filter(Boolean);
                  return (
                    <div
                      key={checkin.id}
                      className="bg-white rounded-2xl px-6 py-4 shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-3">
                        {checkin.image ? (
                          <img
                            src={checkin.image}
                            alt={checkin.propertyName}
                            className="w-11 h-11 rounded-xl object-cover border border-gray-100 shadow-sm shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-[#EAEAEA] border border-gray-100 flex items-center justify-center text-[#B8BCC4] shrink-0">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                              <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
                              <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
                              <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" />
                            </svg>
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-semibold text-[#1A1A1A] mb-0.5">
                            {checkin.propertyName}
                          </p>
                          <p className="text-xs text-[#5E6470]">
                            {metaParts.length > 0 && `${metaParts.join(" • ")} • `}
                            <span className="text-[#1B7A43] font-semibold">+{checkin.profit} profit</span>
                          </p>
                        </div>
                      </div>
                      <button className="bg-[#1B2A41] text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-[#243652] transition-colors shrink-0">
                        Soon
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sticky footer refer banner */}
          <div
            onClick={handleCopyCode}
            className="mb-8 rounded-2xl px-6 py-5 flex items-center justify-between cursor-pointer shadow-md hover:opacity-95 transition-opacity"
            style={{
              background:
                "linear-gradient(135deg, #816639 0%, #A28755 50%, #C3A978 100%)",
            }}
          >
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-[#12233E]/10 flex items-center justify-center shrink-0">
                <Share2 className="w-5 h-5 text-[#12233E]" />
              </div>
              <div>
                <p className="text-[#12233E] text-sm font-bold mb-0.5">
                  Refer a property
                </p>
                <p className="text-[#12233E]/70 text-xs">
                  Earn 25% on property booking - share your code
                </p>
              </div>
            </div>
            <button className="w-9 h-9 rounded-full bg-[#12233E] flex items-center justify-center shrink-0 text-white hover:bg-[#1f375c] transition-colors">
              {copied ? (
                <span className="text-xs font-bold uppercase">Copied</span>
              ) : (
                <Copy className="w-4 h-4 text-white" />
              )}
            </button>
          </div>

          {/* Footer branding */}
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
