"use client";

import { useState, useRef, useEffect, useLayoutEffect, Suspense } from "react";
import { createPortal } from "react-dom";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Heart, Star, MapPin, Search, ChevronDown, Plus, Minus,
  Bell, Settings, BedDouble, Users, CircleDollarSign, ClipboardList, Sparkles,
  SearchX, Check, X,
} from "lucide-react";
import { useCurrency } from "@/src/features/context/CurrencyContext";
import { useProfile } from "@/src/features/hooks/useProfile";
import { useNotifications } from "@/src/features/hooks/useNotifications";
import { useOpenNotification } from "@/src/features/hooks/useOpenNotification";
import { NotificationsDropdown } from "@/src/components/shared/NotificationsDropdown";
import { useWishlistToggle } from "@/src/features/hooks/useWishlistToggle";
import WishlistPickerPopup from "@/src/components/shared/WishlistPickerPopup";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
import { searchProperties } from "@/src/app/renter/propertyService";
import { getPropertyImages, piastresToEgp } from "@/src/lib/utils";
import type { Property as BackendProperty } from "@/src/types/property";
import { excludeCurrentOwnerProperties } from "@/src/lib/propertyOwnership";

const DEFAULT_AVATAR_URL = "/images/profileInfo.jpg";
const APP_ROLES = ["renter", "broker", "owner"] as const;

const AMENITIES = ["Pool", "Wifi", "Beach", "Smart Lock", "AC", "Sea View", "Parking", "BBQ", "Outdoor"];

/* ─────────────── Types ─────────────── */
interface Badge {
  label: string;
  variant: "default" | "green" | "pink";
}

interface Property {
  id: string | number;
  realId?: number;
  image: string;
  images?: string[];
  title: string;
  location: string;
  rating: number;
  reviewsCount: number;
  pricePerNight: number;
  originalPrice?: number;
  discountPercentage?: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  maxGuests: number;
  guestFavourite?: boolean;
  rareFind?: boolean;
  badges: Badge[];
  compound?: string;
  area: string;
  distTo: string;
  type: string;
  guests: number;
  price: number;
  reviews: number;
  raw?: BackendProperty;
}

const badgeStyles: Record<string, React.CSSProperties> = {
  default: { background: "#F3F2F0", color: "#5E6470" },
  green:   { background: "#EDFAF0", color: "#2E7D32" },
  pink:    { background: "#FFF0F0", color: "#C0392B" },
};

/* ─────────────── Property Card ─────────────── */
function PropertyCard({ property }: { property: Property }) {
  const router = useRouter();
  const { basePath } = useRoleBasePath();
  const { formatPrice } = useCurrency();
  const [hovered, setHovered] = useState(false);

  const linkId = property.realId ?? property.id;
  const { wishlisted, showPicker, openPicker, closePicker } = useWishlistToggle(linkId);

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    openPicker();
  };

  return (
    <div
      onClick={() => router.push(`${basePath}/property/${linkId}`)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "#FFFFFF",
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: hovered
          ? "0 10px 30px rgba(0,0,0,0.13)"
          : "0 1px 6px rgba(0,0,0,0.07)",
        border: "1px solid #EDEBE6",
        display: "flex",
        flexDirection: "column",
        transition: "box-shadow 0.25s ease, transform 0.25s ease",
        transform: hovered ? "translateY(-3px)" : "translateY(0)",
        cursor: "pointer",
      }}
    >
      {/* Image */}
      <div style={{ position: "relative", height: 185, overflow: "hidden", flexShrink: 0 }}>
        <img
          src={property.image}
          alt={property.title}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transition: "transform 0.5s ease",
            transform: hovered ? "scale(1.06)" : "scale(1)",
            display: "block",
          }}
        />

        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to bottom, rgba(0,0,0,0.12) 0%, transparent 40%, rgba(0,0,0,0.18) 100%)",
            pointerEvents: "none",
          }}
        />

        {property.guestFavourite && (
          <div
            style={{
              position: "absolute",
              top: 10,
              left: 10,
              background: "rgba(255,255,255,0.96)",
              borderRadius: 20,
              padding: "4px 10px",
              display: "flex",
              alignItems: "center",
              gap: 4,
              boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
            }}
          >
            <Star style={{ width: 9, height: 9, fill: "#F5A623", color: "#F5A623" }} />
            <span style={{ fontSize: 10, fontWeight: 700, color: "#1A1A1A", letterSpacing: "0.04em" }}>
              GUEST FAVOURITE
            </span>
          </div>
        )}

        <button
          onClick={handleWishlistClick}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            background: "rgba(255,255,255,0.92)",
            border: "none",
            cursor: "pointer",
            padding: 0,
            lineHeight: 0,
            width: 30,
            height: 30,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            transition: "transform 0.15s",
          }}
        >
          <Heart
            style={{
              width: 15,
              height: 15,
              fill: wishlisted ? "#C5A572" : "transparent",
              color: wishlisted ? "#C5A572" : "#1A1A1A",
              transition: "all 0.2s",
            }}
          />
        </button>
      </div>

      {showPicker && (
        <WishlistPickerPopup
          propertyId={linkId}
          propertyTitle={property.title}
          onClose={closePicker}
        />
      )}

      {/* Body */}
      <div style={{ padding: "13px 14px 14px", display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 6 }}>
          <span style={{ fontWeight: 700, fontSize: 13.5, color: "#1A1A1A", lineHeight: 1.3, flex: 1 }}>
            {property.title}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 3, flexShrink: 0 }}>
            <Star style={{ width: 12, height: 12, fill: "#F5A623", color: "#F5A623" }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: "#1A1A1A" }}>
              {property.rating.toFixed(1)}
            </span>
            <span style={{ fontSize: 11, color: "#9CA3AF", fontWeight: 400 }}>
              ({property.reviews})
            </span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <MapPin style={{ width: 11, height: 11, color: "#9CA3AF", flexShrink: 0 }} />
          <span style={{ fontSize: 11.5, color: "#6B7280" }}>
            {property.area} · {property.distTo}
          </span>
        </div>

        <div>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              fontSize: 11,
              fontWeight: 500,
              color: "#374151",
              background: "#F3F2F0",
              borderRadius: 20,
              padding: "4px 11px",
            }}
          >
            {property.type} · {property.beds} beds · {property.guests} guests
          </span>
        </div>

        {property.badges.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {property.badges.map((b) => (
              <span
                key={b.label}
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  borderRadius: 20,
                  padding: "3px 10px",
                  ...badgeStyles[b.variant],
                }}
              >
                {b.label}
              </span>
            ))}
          </div>
        )}

        <div style={{ flex: 1 }} />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 4,
            paddingTop: 10,
            borderTop: "1px solid #F3F2F0",
          }}
        >
          <div style={{ lineHeight: 1.2 }}>
            <span style={{ fontWeight: 800, fontSize: 14, color: "#1A1A1A" }}>
              {formatPrice(property.price)}
            </span>
            <span style={{ fontSize: 11.5, color: "#9CA3AF", fontWeight: 400 }}> / night</span>
          </div>
          <Link
            href={`${basePath}/property/${linkId}`}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#1B2A41",
              color: "white",
              border: "none",
              cursor: "pointer",
              fontSize: 11.5,
              fontWeight: 700,
              padding: "6px 14px",
              borderRadius: 20,
              textDecoration: "none",
              transition: "background 0.15s",
              display: "inline-block",
            }}
            className="book-now-btn"
          >
            Book Now
          </Link>
        </div>
      </div>
    </div>
  );
}

const SORT_OPTIONS = [
  { label: "Top Rated", value: "Top rated" },
  { label: "Price: Low to High", value: "Price" },
  { label: "Newest", value: "Newest" },
];

function FiltersPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { basePath } = useRoleBasePath();
  const currentRole = APP_ROLES.find((role) => pathname?.startsWith(`/${role}`)) || "renter";

  /* Profile + Notifications */
  const { profile, isLoading: isProfileLoading } = useProfile();
  const { notifications, unreadCount, isLoading: isNotifLoading, error: notifError, markAsRead } =
    useNotifications(true);
  const openNotification = useOpenNotification(markAsRead);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isNotifOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isNotifOpen]);

  const displayName = profile
    ? [profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
      profile.fullLegalName ||
      profile.email
    : "";

  /* Top search input */
  const [topSearchQuery, setTopSearchQuery] = useState(searchParams.get("q") ?? "");

  /* Filter form state */
  const [bedrooms, setBedrooms] = useState("Any");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [minPrice, setMinPrice] = useState(1000);
  const [maxPrice, setMaxPrice] = useState(20000);
  const [partyAllowed, setPartyAllowed] = useState(false);
  const [petsAllowed, setPetsAllowed] = useState(false);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  /* Active query filters that were actually applied */
  const [appliedFilters, setAppliedFilters] = useState({
    keyword: searchParams.get("q") ?? "",
    bedrooms: "Any",
    adults: 2,
    children: 0,
    minPrice: 1000,
    maxPrice: 20000,
    partyAllowed: false,
    petsAllowed: false,
    selectedAmenities: [] as string[],
  });

  /* Sort dropdown */
  const [activeSort, setActiveSort] = useState("Top rated");
  const [sortOpen, setSortOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const sortContainerRef = useRef<HTMLDivElement>(null);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  const [sortPos, setSortPos] = useState<{ top: number; right: number } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (!sortOpen) return;

    const updatePos = () => {
      if (sortContainerRef.current) {
        const rect = sortContainerRef.current.getBoundingClientRect();
        setSortPos({
          top: rect.bottom + 6,
          right: window.innerWidth - rect.right,
        });
      }
    };

    updatePos();

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const insideContainer = sortContainerRef.current && sortContainerRef.current.contains(target);
      const insideDropdown = sortDropdownRef.current && sortDropdownRef.current.contains(target);
      if (!insideContainer && !insideDropdown) {
        setSortOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("resize", updatePos);
    window.addEventListener("scroll", updatePos, true);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("resize", updatePos);
      window.removeEventListener("scroll", updatePos, true);
    };
  }, [sortOpen]);

  const currentSortOption = SORT_OPTIONS.find((opt) => opt.value === activeSort);
  const activeSortLabel = currentSortOption ? currentSortOption.label : "Top Rated";

  /* Property list & fetch state */
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const toggleAmenity = (a: string) =>
    setSelectedAmenities((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );

  const clearAll = () => {
    setBedrooms("Any");
    setAdults(0);
    setChildren(0);
    setMinPrice(1000);
    setMaxPrice(20000);
    setPartyAllowed(false);
    setPetsAllowed(false);
    setSelectedAmenities([]);
    setTopSearchQuery("");
    setAppliedFilters({
      keyword: "",
      bedrooms: "Any",
      adults: 0,
      children: 0,
      minPrice: 1000,
      maxPrice: 20000,
      partyAllowed: false,
      petsAllowed: false,
      selectedAmenities: [],
    });
  };

  const handleApply = () => {
    setAppliedFilters({
      keyword: topSearchQuery.trim(),
      bedrooms,
      adults,
      children,
      minPrice,
      maxPrice,
      partyAllowed,
      petsAllowed,
      selectedAmenities,
    });
  };

  const handleTopSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleApply();
    }
  };

  const minPct = ((minPrice - 1000) / (20000 - 1000)) * 100;
  const maxPct = ((maxPrice - 1000) / (20000 - 1000)) * 100;

  function mapBackendPropertyToLocal(p: BackendProperty): Property {
    const raw = p as unknown as Record<string, unknown>;

    const bedsHighlight = p.highlights?.find(h => h.title.toLowerCase().includes("bed") || h.title.toLowerCase().includes("bedroom"));
    const bedsFromHighlight = bedsHighlight ? parseInt(bedsHighlight.title) || undefined : undefined;
    const bedsCount = (raw.bedrooms as number) ?? bedsFromHighlight ?? 2;

    const priceFromEgpField = parseFloat(raw.price_per_night_egp as string);
    const priceFromNightlyRate = parseFloat(raw.nightlyRate as string);
    const priceFromBasePrice =
      typeof raw.basePricePerNight === "number" ? piastresToEgp(raw.basePricePerNight) : undefined;
    const price =
      p.pricePerNight ??
      (!Number.isNaN(priceFromEgpField) ? priceFromEgpField : undefined) ??
      (!Number.isNaN(priceFromNightlyRate) ? priceFromNightlyRate : undefined) ??
      priceFromBasePrice ??
      0;

    const guests = p.maxGuests ?? (raw.max_guests as number) ?? 4;
    const reviews = p.reviewCount ?? (raw.totalReviews as number) ?? 0;

    const ratingFromAverage = parseFloat(raw.averageRating as string);
    const rating = p.rating ?? (!Number.isNaN(ratingFromAverage) ? ratingFromAverage : undefined) ?? 5.0;

    const area = p.location?.city ?? (raw.city as string) ?? (raw.governorate as string) ?? "North Coast";
    const propertyType = p.type ?? (raw.propertyType as string) ?? "Villa";

    return {
      id: p.id,
      realId: p.id,
      title: p.title,
      location: p.location?.address ?? area,
      ratingCount: reviews,
      reviewsCount: reviews,
      pricePerNight: price,
      bedrooms: bedsCount,
      beds: bedsCount,
      bathrooms: p.bathrooms ?? 1,
      maxGuests: guests,
      area,
      distTo: p.location?.address ? `${p.location.address.slice(0, 15)}...` : "Near Beach",
      type: propertyType,
      guests,
      badges: p.amenities?.slice(0, 3).map((a) => ({
        label: a.label,
        variant: "default" as const,
      })) ?? [],
      price,
      rating,
      reviews,
      image: getPropertyImages(raw)[0] ?? "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
      guestFavourite: rating >= 4.8,
      raw: p,
    };
  }

  const fetchPropertiesData = async (pageNum: number, isLoadMore = false) => {
    try {
      if (isLoadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError(null);
      }

      const params: Record<string, string | number | boolean> = {
        page: pageNum,
        limit: 12,
      };

      if (appliedFilters.keyword) {
        params.keyword = appliedFilters.keyword;
      }
      if (appliedFilters.bedrooms && appliedFilters.bedrooms !== "Any") {
        params.bedrooms = appliedFilters.bedrooms.replace("+", "");
      }
      if (appliedFilters.adults || appliedFilters.children) {
        params.guests = Number(appliedFilters.adults) + (Number(appliedFilters.children) || 0);
      }
      if (appliedFilters.minPrice && appliedFilters.minPrice > 1000) {
        params.minPrice = appliedFilters.minPrice;
      }
      if (appliedFilters.maxPrice && appliedFilters.maxPrice < 20000) {
        params.maxPrice = appliedFilters.maxPrice;
      }
      if (appliedFilters.selectedAmenities && appliedFilters.selectedAmenities.length > 0) {
        params.amenities = appliedFilters.selectedAmenities.join(",");
      }

      if (activeSort === "Top rated") {
        params.sort = "rating_desc";
      } else if (activeSort === "Price") {
        params.sort = "price_asc";
      } else if (activeSort === "Newest") {
        params.sort = "newest";
      }

      const response = await searchProperties(params);
      let fetchedList: (BackendProperty & { ownerId?: string })[] = [];
      let totalCount = 0;

      if (response && response.data) {
        if (Array.isArray(response.data)) {
          fetchedList = response.data as (BackendProperty & { ownerId?: string })[];
          totalCount = response.data.length;
        } else {
          fetchedList = (response.data.data ?? []) as (BackendProperty & { ownerId?: string })[];
          totalCount = response.data.total ?? fetchedList.length;
        }
      }

      let visibleList = excludeCurrentOwnerProperties(fetchedList, profile?.id);

      // Client-side filtering for house rules (parties / pets)
      if (appliedFilters.partyAllowed) {
        visibleList = visibleList.filter((item) => {
          const rules = (item as any).houseRules;
          if (Array.isArray(rules)) {
            return rules.some(
              (r: any) =>
                r.label?.toLowerCase().includes("part") &&
                (r.type === "allowed" || r.value === "allowed" || r.value === true)
            );
          }
          if (rules && typeof rules === "object") {
            return rules.parties === true || rules.partyAllowed === true;
          }
          return true;
        });
      }

      if (appliedFilters.petsAllowed) {
        visibleList = visibleList.filter((item) => {
          const rules = (item as any).houseRules;
          if (Array.isArray(rules)) {
            return rules.some(
              (r: any) =>
                r.label?.toLowerCase().includes("pet") &&
                (r.type === "allowed" || r.value === "allowed" || r.value === true)
            );
          }
          if (rules && typeof rules === "object") {
            return rules.pets === true || rules.petsAllowed === true;
          }
          return true;
        });
      }

      const mapped = visibleList.map(mapBackendPropertyToLocal);

      if (isLoadMore) {
        setProperties((prev) => [...prev, ...mapped]);
      } else {
        setProperties(mapped);
      }

      setHasMore((isLoadMore ? properties.length : 0) + mapped.length < totalCount && mapped.length > 0);
    } catch (err) {
      console.error("Failed to load filter properties:", err);
      setError("Failed to fetch properties. Please try again.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (isProfileLoading) return;
    setPage(1);
    fetchPropertiesData(1, false);
  }, [isProfileLoading, profile?.id, appliedFilters, activeSort]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPropertiesData(nextPage, true);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        .filters-page, .filters-page *, .filters-page *::before, .filters-page *::after {
          box-sizing: border-box;
        }
        .filters-page {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        .bedroom-btn:hover { border-color: #1B2A41 !important; }
        .amenity-btn:hover { border-color: #1B2A41 !important; color: #1B2A41 !important; }
        .book-now-btn:hover {
          background: #243652 !important;
          transform: translateY(-1px);
        }
        .apply-filters-btn:hover {
          background: #243652 !important;
          transform: translateY(-1px);
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #E0D9CF; border-radius: 4px; }
        
        .price-slider-min, .price-slider-max {
          pointer-events: none;
        }
        .price-slider-min::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 18px; height: 18px;
          border-radius: 50%;
          background: #1B2A41;
          border: 2.5px solid white;
          box-shadow: 0 2px 8px rgba(27,42,65,0.35);
          cursor: pointer;
          pointer-events: auto;
        }
        .price-slider-max::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 18px; height: 18px;
          border-radius: 50%;
          background: #C5A572;
          border: 2.5px solid white;
          box-shadow: 0 2px 8px rgba(197,165,114,0.45);
          cursor: pointer;
          pointer-events: auto;
        }
        .price-slider-min::-moz-range-thumb {
          width: 18px; height: 18px;
          border-radius: 50%;
          background: #1B2A41;
          border: 2.5px solid white;
          box-shadow: 0 2px 8px rgba(27,42,65,0.35);
          cursor: pointer;
          pointer-events: auto;
        }
        .price-slider-max::-moz-range-thumb {
          width: 18px; height: 18px;
          border-radius: 50%;
          background: #C5A572;
          border: 2.5px solid white;
          box-shadow: 0 2px 8px rgba(197,165,114,0.45);
          cursor: pointer;
          pointer-events: auto;
        }
      `}</style>

      <div
        className="filters-page"
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          background: "#FAFAF8",
        }}
      >
        {/* ══════════════ MAIN ══════════════ */}
        <main style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh", padding: "24px 32px", background: "#F4EBE1" }}>
          
          {/* ── TOP BAR ── */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
            {/* Search */}
            <div style={{ width: 440, position: "relative" }}>
              <Search
                onClick={handleApply}
                style={{ position: "absolute", left: 18, top: "50%", transform: "translateY(-50%)", width: 16, height: 16, color: "#9CA3AF", cursor: "pointer" }}
              />
              <input
                type="text"
                value={topSearchQuery}
                onChange={(e) => setTopSearchQuery(e.target.value)}
                onKeyDown={handleTopSearchKeyDown}
                placeholder="Search destinations, resorts, or villas"
                style={{
                  width: "100%", padding: "14px 44px 14px 44px",
                  borderRadius: 30, border: "none", background: "white",
                  fontSize: 13, color: "#1A1A1A",
                  outline: "none", fontFamily: "inherit",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.02)",
                }}
              />
              {topSearchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setTopSearchQuery("");
                    setAppliedFilters((prev) => ({ ...prev, keyword: "" }));
                  }}
                  style={{
                    position: "absolute",
                    right: 14,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#9CA3AF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 4,
                  }}
                >
                  <X style={{ width: 14, height: 14 }} />
                </button>
              )}
            </div>

            {/* Profile — real data / notifications / settings (matches Navbar) */}
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              {/* Notifications bell */}
              <div ref={notifRef} style={{ position: "relative" }}>
                <button
                  onClick={() => setIsNotifOpen((open) => !open)}
                  style={{
                    position: "relative", width: 32, height: 32,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", background: "none", border: "none",
                    color: "#9CA3AF", transition: "color 0.2s", paddingRight: 10,
                  }}
                  aria-label="Notifications"
                >
                  <Bell style={{ width: 20, height: 20 }} />
                  {unreadCount > 0 && (
                    <span style={{
                      position: "absolute", top: -6, right: 2,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      minWidth: 16, height: 20, width: 20,
                      borderRadius: "50%", background: "#D6392E",
                      border: "1px solid white", fontSize: 10, color: "white",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
                    }}>
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>
                {isNotifOpen && (
                  <NotificationsDropdown
                    notifications={notifications}
                    isLoading={isNotifLoading}
                    error={notifError}
                    onOpenNotification={openNotification}
                    viewAllHref={`/${currentRole}/profile/notification`}
                    onClose={() => setIsNotifOpen(false)}
                  />
                )}
              </div>

              {/* Settings */}
              <button
                onClick={() => router.push(`/${currentRole}/profile`)}
                aria-label="Settings"
                style={{
                  width: 32, height: 32,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "#9CA3AF", cursor: "pointer",
                  background: "none", border: "none",
                  borderRight: "1px solid #D1D5DB", paddingRight: 10,
                  transition: "color 0.2s",
                }}
              >
                <Settings style={{ width: 20, height: 20 }} />
              </button>

              {/* Name + avatar */}
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontSize: 13.5, fontWeight: 700, color: "#1A1A1A", margin: 0, lineHeight: 1.2 }}>
                    {isProfileLoading ? "…" : displayName}
                  </p>
                  <p style={{ fontSize: 11, color: "#9CA3AF", margin: 0 }}>Personal account</p>
                </div>
                <div
                  onClick={() => router.push(`/${currentRole}/profile`)}
                  style={{ width: 40, height: 40, borderRadius: "50%", overflow: "hidden", cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", background: "#E5E7EB", flexShrink: 0 }}
                >
                  <img
                    src={profile?.avatarUrl || DEFAULT_AVATAR_URL}
                    alt="Avatar"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = DEFAULT_AVATAR_URL; }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ── CONTENT (Filters + Grid) ── */}
          <div style={{ display: "flex", gap: 28, flex: 1, minHeight: 0, alignItems: "flex-start" }}>
            
            {/* ── LEFT: Filters Card ── */}
            <div
              style={{
                width: 320,
                background: "white",
                borderRadius: 24,
                padding: "24px 28px",
                display: "flex",
                flexDirection: "column",
                flexShrink: 0,
                boxShadow: "0 1px 8px rgba(0,0,0,0.02)",
                position: "sticky",
                top: 24,
                maxHeight: "calc(100vh - 48px)",
                overflowY: "auto",
              }}
            >
              {/* Header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
                <span style={{ fontWeight: 800, fontSize: 19, color: "#1A1A1A" }}>Filters</span>
                <button
                  onClick={clearAll}
                  style={{
                    background: "none", border: "none", cursor: "pointer",
                    fontSize: 12.5, fontWeight: 600, color: "#C5A572",
                    padding: 0, fontFamily: "inherit",
                  }}
                >
                  Clear All
                </button>
              </div>

              {/* BEDROOMS */}
              <section style={{ marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                  <div style={{ width: 20, height: 20, borderRadius: 6, background: "#F3F2F0", display: "flex", alignItems: "center", justifyContent: "center", color: "#6B7280" }}>
                    <BedDouble size={12} />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#374151", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    Bedrooms
                  </span>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {["Any", "1", "2", "3", "4+"].map((b) => (
                    <button
                      key={b}
                      onClick={() => setBedrooms(b)}
                      className="bedroom-btn"
                      style={{
                        height: 38,
                        padding: b === "Any" ? "0 16px" : "0",
                        width: b === "Any" ? "auto" : 38,
                        borderRadius: b === "Any" ? 20 : "50%",
                        border: "1.5px solid",
                        borderColor: bedrooms === b ? "#1B2A41" : "#E5E1DA",
                        background: bedrooms === b ? "#1B2A41" : "white",
                        color: bedrooms === b ? "white" : "#4B5563",
                        fontSize: 12.5, fontWeight: 600, cursor: "pointer",
                        fontFamily: "inherit", transition: "all 0.15s",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </section>

              {/* GUESTS */}
              <section style={{ marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                  <div style={{ width: 20, height: 20, borderRadius: 6, background: "#F3F2F0", display: "flex", alignItems: "center", justifyContent: "center", color: "#6B7280" }}>
                    <Users size={12} />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#374151", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    Guests
                  </span>
                </div>
                {[
                  { label: "Adults", sub: "Ages 18+", val: adults, set: setAdults },
                  { label: "Children", sub: "Ages 2-12", val: children, set: setChildren },
                ].map((g, i) => (
                  <div
                    key={g.label}
                    style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      marginBottom: i === 0 ? 14 : 0,
                    }}
                  >
                    <div>
                      <p style={{ fontSize: 13.5, fontWeight: 600, color: "#1A1A1A", margin: "0 0 2px" }}>{g.label}</p>
                      <p style={{ fontSize: 11, color: "#9CA3AF", margin: 0 }}>{g.sub}</p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <button
                        onClick={() => g.set(Math.max(0, g.val - 1))}
                        style={{
                          width: 30, height: 30, borderRadius: "50%",
                          border: "1.5px solid #E5E1DA", background: "white",
                          cursor: "pointer", display: "flex", alignItems: "center",
                          justifyContent: "center", color: "#374151",
                        }}
                      >
                        <Minus style={{ width: 13, height: 13 }} />
                      </button>
                      <span style={{ fontSize: 14, fontWeight: 700, color: "#1A1A1A", minWidth: 16, textAlign: "center" }}>
                        {g.val}
                      </span>
                      <button
                        onClick={() => g.set(g.val + 1)}
                        style={{
                          width: 30, height: 30, borderRadius: "50%",
                          border: "none", background: "#1B2A41",
                          cursor: "pointer", display: "flex", alignItems: "center",
                          justifyContent: "center", color: "white",
                        }}
                      >
                        <Plus style={{ width: 13, height: 13 }} />
                      </button>
                    </div>
                  </div>
                ))}
              </section>

              {/* PRICE RANGE */}
              <section style={{ marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 20, height: 20, borderRadius: 6, background: "#F3F2F0", display: "flex", alignItems: "center", justifyContent: "center", color: "#6B7280" }}>
                      <CircleDollarSign size={12} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "#374151", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                      Price Range
                    </span>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#C5A572" }}>
                    EGP {Math.round(minPrice / 1000)}K — EGP {Math.round(maxPrice / 1000)}K
                  </span>
                </div>
                
                {/* Range Slider */}
                <div style={{ position: "relative", marginBottom: 8 }}>
                  <div style={{ height: 5, borderRadius: 3, background: "#E5E1DA", position: "relative", margin: "12px 0" }}>
                    <div
                      style={{
                        position: "absolute", left: `${minPct}%`, right: `${100 - maxPct}%`,
                        top: 0, bottom: 0,
                        background: "linear-gradient(90deg, #1B2A41 0%, #C5A572 100%)",
                        borderRadius: 3,
                      }}
                    />
                  </div>
                  <input
                    type="range" min={1000} max={20000} step={100} value={minPrice}
                    onChange={(e) => setMinPrice(Math.min(Number(e.target.value), maxPrice - 500))}
                    className="price-slider-min"
                    style={{
                      position: "absolute", top: 2, left: 0, width: "100%",
                      appearance: "none", WebkitAppearance: "none",
                      background: "transparent", cursor: "pointer",
                      zIndex: 2, height: 18, margin: 0, accentColor: "#1B2A41",
                    }}
                  />
                  <input
                    type="range" min={1000} max={20000} step={100} value={maxPrice}
                    onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice + 500))}
                    className="price-slider-max"
                    style={{
                      position: "absolute", top: 2, left: 0, width: "100%",
                      appearance: "none", WebkitAppearance: "none",
                      background: "transparent", cursor: "pointer",
                      zIndex: 3, height: 18, margin: 0, accentColor: "#C5A572",
                    }}
                  />
                </div>
                
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
                  <div>
                    <p style={{ fontSize: 9.5, color: "#9CA3AF", margin: "0 0 2px", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 700 }}>Min</p>
                    <p style={{ fontSize: 13.5, fontWeight: 700, color: "#1A1A1A", margin: 0 }}>{minPrice.toLocaleString()} EGP</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontSize: 9.5, color: "#9CA3AF", margin: "0 0 2px", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 700 }}>Max</p>
                    <p style={{ fontSize: 13.5, fontWeight: 700, color: "#1A1A1A", margin: 0 }}>{maxPrice.toLocaleString()} EGP</p>
                  </div>
                </div>
              </section>

              {/* HOUSE RULES */}
              <section style={{ marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                  <div style={{ width: 20, height: 20, borderRadius: 6, background: "#F3F2F0", display: "flex", alignItems: "center", justifyContent: "center", color: "#6B7280" }}>
                    <ClipboardList size={12} />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#374151", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    House Rules
                  </span>
                </div>
                {[
                  { label: "Party allowed", val: partyAllowed, set: setPartyAllowed },
                  { label: "Pets allowed", val: petsAllowed, set: setPetsAllowed },
                ].map((rule, i) => (
                  <div
                    key={rule.label}
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: i === 0 ? 14 : 0 }}
                  >
                    <span style={{ fontSize: 13, color: "#1A1A1A", fontWeight: 500 }}>{rule.label}</span>
                    <button
                      onClick={() => rule.set(!rule.val)}
                      style={{
                        width: 44, height: 24, borderRadius: 12, border: "none",
                        background: rule.val ? "#22C55E" : "#D1D5DB",
                        cursor: "pointer", position: "relative", transition: "background 0.2s", flexShrink: 0,
                      }}
                    >
                      <span
                        style={{
                          position: "absolute", top: 2,
                          left: rule.val ? 22 : 2,
                          width: 20, height: 20, borderRadius: "50%",
                          background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
                          transition: "left 0.2s",
                        }}
                      />
                    </button>
                  </div>
                ))}
              </section>

              {/* AMENITIES */}
              <section style={{ marginBottom: 28 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                  <div style={{ width: 20, height: 20, borderRadius: 6, background: "#F3F2F0", display: "flex", alignItems: "center", justifyContent: "center", color: "#6B7280" }}>
                    <Sparkles size={12} />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#374151", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    Amenities
                  </span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {AMENITIES.map((a) => {
                    const active = selectedAmenities.includes(a);
                    return (
                      <button
                        key={a}
                        onClick={() => toggleAmenity(a)}
                        className="amenity-btn"
                        style={{
                          padding: "6px 14px", borderRadius: 20,
                          border: "1.5px solid",
                          borderColor: active ? "#1B2A41" : "#E5E1DA",
                          background: active ? "#1B2A41" : "white",
                          color: active ? "white" : "#4B5563",
                          fontSize: 12, fontWeight: active ? 700 : 500,
                          cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
                        }}
                      >
                        {a}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* APPLY FILTERS BUTTON */}
              <button
                onClick={handleApply}
                className="apply-filters-btn"
                style={{
                  width: "100%",
                  padding: "14px",
                  borderRadius: 14,
                  background: "linear-gradient(135deg, #1B2A41 0%, #243652 100%)",
                  color: "white",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: 700,
                  fontFamily: "inherit",
                  transition: "opacity 0.15s, transform 0.15s",
                  letterSpacing: "0.02em",
                  boxShadow: "0 4px 14px rgba(27,42,65,0.25)",
                }}
              >
                Apply Filters
              </button>
            </div>

            {/* ── RIGHT: Results Grid ── */}
            <div style={{ flex: 1, paddingBottom: 40, minWidth: 0 }}>
              
              {/* Header row */}
              <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 20 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 800, color: "#1B2A41", margin: "0 0 4px", letterSpacing: "-0.01em" }}>
                    <span style={{ color: "#C5A572" }}>{properties.length}</span> Stays Available
                  </h1>
                  <p style={{ fontSize: 13, color: "#6B7280", margin: 0 }}>
                    Find the perfect coastal getaway in North Coast
                  </p>
                </div>
                <div ref={sortContainerRef} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 12.5, color: "#9CA3AF" }}>Sort by:</span>
                  <button
                    onClick={() => setSortOpen((o) => !o)}
                    style={{
                      display: "flex", alignItems: "center", gap: 6,
                      padding: "8px 14px", borderRadius: 20,
                      border: "1px solid #E5E1DA", background: "white",
                      fontSize: 12.5, fontWeight: 600, color: "#1A1A1A",
                      cursor: "pointer", fontFamily: "inherit",
                    }}
                  >
                    {activeSortLabel}
                    <ChevronDown style={{ width: 14, height: 14, color: "#9CA3AF", transform: sortOpen ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
                  </button>
                </div>
              </div>

              {/* State handling */}
              {loading ? (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 340 }}>
                  <span style={{ fontSize: 14, color: "#5E6470", fontWeight: 600 }}>Loading properties...</span>
                </div>
              ) : error ? (
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: 340, color: "#DC2626" }}>
                  <p style={{ fontSize: 14, fontWeight: 600 }}>{error}</p>
                  <button onClick={() => fetchPropertiesData(1, false)} style={{ marginTop: 12, background: "#1B2A41", color: "white", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer" }}>Retry</button>
                </div>
              ) : properties.length === 0 ? (
                <div
                  style={{
                    background: "white",
                    borderRadius: 20,
                    border: "1px solid #F0EDE8",
                    boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "80px 40px",
                    minHeight: 340,
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: "50%",
                      background: "#F5F3EF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 24,
                    }}
                  >
                    <SearchX style={{ width: 32, height: 32, color: "#9CA3AF", strokeWidth: 1.5 }} />
                  </div>
                  <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1A1A1A", margin: "0 0 10px", lineHeight: 1.3 }}>
                    No properties match your filter
                  </h2>
                  <p style={{ fontSize: 13.5, color: "#6B7280", margin: "0 0 28px", lineHeight: 1.5 }}>
                    Try broadening your search or resetting some of your filters.
                  </p>
                  <button
                    onClick={clearAll}
                    style={{
                      background: "#1B2A41",
                      color: "white",
                      border: "none",
                      borderRadius: 12,
                      padding: "11px 28px",
                      fontSize: 13.5,
                      fontWeight: 700,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      transition: "background 0.15s",
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 20 }}>
                    {properties.map((p) => (
                      <PropertyCard key={p.id} property={p} />
                    ))}
                  </div>

                  {hasMore && (
                    <div style={{ display: "flex", justifyContent: "center", marginTop: 32 }}>
                      <button
                        onClick={handleLoadMore}
                        disabled={loadingMore}
                        style={{
                          background: "#1B2A41",
                          color: "white",
                          border: "none",
                          borderRadius: 12,
                          padding: "12px 32px",
                          fontSize: 13.5,
                          fontWeight: 700,
                          cursor: "pointer",
                          fontFamily: "inherit",
                          transition: "background 0.15s",
                        }}
                      >
                        {loadingMore ? "Loading more..." : "Load More"}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

          </div>
        </main>
      </div>

      {sortOpen && mounted && sortPos && createPortal(
        <div
          ref={sortDropdownRef}
          style={{
            position: "fixed",
            top: sortPos.top,
            right: sortPos.right,
            minWidth: 180,
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05)",
            border: "1px solid #E5E7EB",
            padding: "6px 0",
            zIndex: 9999,
          }}
        >
          {SORT_OPTIONS.map((opt) => {
            const isSelected = activeSort === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => {
                  setActiveSort(opt.value);
                  setSortOpen(false);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  padding: "8px 14px",
                  fontSize: 12.5,
                  fontWeight: isSelected ? 700 : 500,
                  color: isSelected ? "#1B2A41" : "#4B5563",
                  backgroundColor: isSelected ? "#F3F4F6" : "transparent",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  fontFamily: "inherit",
                }}
              >
                <span>{opt.label}</span>
                {isSelected && <Check style={{ width: 14, height: 14, color: "#C5A572" }} />}
              </button>
            );
          })}
        </div>,
        document.body
      )}
    </>
  );
}

export default function FiltersPage() {
  return (
    <Suspense fallback={null}>
      <FiltersPageContent />
    </Suspense>
  );
}