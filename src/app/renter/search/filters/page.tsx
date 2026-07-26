"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Heart, Star, MapPin, Search, Settings, ChevronDown, Plus, Minus, Home, BedDouble, SearchX
} from "lucide-react";
import { searchProperties } from "@/src/app/renter/propertyService";
import { getPropertyImages, piastresToEgp } from "@/src/lib/utils";
import type { Property as BackendProperty } from "@/src/types/property";
import { useWishlistToggle } from "@/src/features/hooks/useWishlistToggle";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";

const AMENITIES = ["Pool", "WiFi", "Beach", "Smart Lock", "AC", "Sea View", "Parking", "BBQ", "Garden"];

interface MappedProperty {
  id: string | number;
  title: string;
  view: string;
  type: string;
  beds: number;
  rating: number;
  price: number;
  tags: string[];
  image: string;
}

function PropertyCard({ p }: { p: MappedProperty }) {
  const router = useRouter();
  const { basePath } = useRoleBasePath();
  const { wishlisted, toggle } = useWishlistToggle(p.id);

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    void toggle();
  };

  return (
    <div
      className="preview-card"
      onClick={() => router.push(`${basePath}/property/${p.id}`)}
      style={{
        background: "white",
        borderRadius: 20,
        border: "1px solid #F0EDE8",
        overflow: "hidden",
        transition: "box-shadow 0.2s, transform 0.2s",
        cursor: "pointer",
      }}
    >
      {/* Image */}
      <div style={{ position: "relative", height: 160, overflow: "hidden", padding: 10, background: "#EAEAEA" }}>
        {p.image ? (
          <img
            src={p.image}
            alt={p.title}
            style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 14 }}
          />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#B8BCC4", borderRadius: 14 }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
        )}
        <button
          onClick={handleWishlistClick}
          style={{
            position: "absolute",
            top: 18,
            right: 18,
            background: "white",
            border: "none",
            cursor: "pointer",
            width: 26,
            height: 26,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
            padding: 0,
          }}
        >
          <Heart
            style={{
              width: 13,
              height: 13,
              fill: wishlisted ? "#C5A572" : "transparent",
              color: wishlisted ? "#C5A572" : "#9CA3AF",
              transition: "all 0.2s",
            }}
          />
        </button>
      </div>

      {/* Body */}
      <div style={{ padding: "12px 16px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
        {/* Title & Price row */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <span style={{ fontWeight: 800, fontSize: 13.5, color: "#1A1A1A", flex: 1, paddingRight: 8, lineHeight: 1.3 }}>
            {p.title}
          </span>
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <span style={{ fontWeight: 800, fontSize: 13.5, color: "#1A1A1A", display: "block" }}>
              EGP {p.price.toLocaleString()}
            </span>
            <span style={{ fontSize: 10, color: "#9CA3AF" }}>/night</span>
          </div>
        </div>

        {/* Details row */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 11.5, color: "#6B7280" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Star style={{ width: 12, height: 12, fill: "#C5A572", color: "#C5A572" }} />
            <span style={{ fontWeight: 700, color: "#1A1A1A" }}>{p.rating.toFixed(1)}</span>
          </div>
          <span style={{ color: "#D1D5DB" }}>•</span>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <BedDouble style={{ width: 12, height: 12 }} />
            <span>{p.beds} beds</span>
          </div>
          <span style={{ color: "#D1D5DB" }}>•</span>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Home style={{ width: 12, height: 12 }} />
            <span>{p.type}</span>
          </div>
          <span style={{ color: "#D1D5DB" }}>•</span>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <MapPin style={{ width: 12, height: 12 }} />
            <span>{p.view}</span>
          </div>
        </div>

        {/* Tags row - real amenities if available */}
        {p.tags.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
            {p.tags.slice(0, 3).map((tag, i) => (
              <span
                key={i}
                style={{
                  fontSize: 10.5,
                  fontWeight: 600,
                  borderRadius: 6,
                  padding: "4px 8px",
                  background: "#F5F3EF",
                  color: "#6B7280",
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function FiltersPage() {
  /* Filter state */
  const [bedrooms, setBedrooms] = useState("Any");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(1);
  const [minPrice, setMinPrice] = useState(2000);
  const [maxPrice, setMaxPrice] = useState(8000);
  const [partyAllowed, setPartyAllowed] = useState(false);
  const [petsAllowed, setPetsAllowed] = useState(true);
  const [mixedGroups, setMixedGroups] = useState(true);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(["Pool", "WiFi", "Beach"]);

  /* Search input state */
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  /* Data state */
  const [properties, setProperties] = useState<MappedProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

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
    setMixedGroups(false);
    setSelectedAmenities([]);
    setSearchQuery("");
  };

  const fmt = (n: number) =>
    n >= 1000 ? `${(n / 1000).toFixed(0)}k` : `${n}`;

  const minPct = ((minPrice - 1000) / (20000 - 1000)) * 100;
  const maxPct = ((maxPrice - 1000) / (20000 - 1000)) * 100;

  function mapBackendPropertyToLocal(p: BackendProperty): MappedProperty {
    const raw = p as unknown as Record<string, unknown>;

    const bedsHighlight = p.highlights?.find((h) =>
      h.title.toLowerCase().includes("bed") || h.title.toLowerCase().includes("bedroom")
    );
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

    const ratingFromAverage = parseFloat(raw.averageRating as string);
    const rating = p.rating ?? (!Number.isNaN(ratingFromAverage) ? ratingFromAverage : undefined) ?? 5.0;

    const area = p.location?.city ?? (raw.city as string) ?? (raw.governorate as string) ?? "North Coast";
    const propertyType = p.type ?? (raw.propertyType as string) ?? "Villa";

    let tags: string[] = [];
    if (Array.isArray(p.amenities)) {
      tags = p.amenities.map((a) => (typeof a === "string" ? a : a.label)).filter(Boolean);
    } else if (Array.isArray(raw.amenities)) {
      tags = (raw.amenities as any[]).map((a) => (typeof a === "string" ? a : a?.label ?? a?.name)).filter(Boolean);
    }

    return {
      id: p.id,
      title: p.title,
      view: area,
      type: propertyType,
      beds: bedsCount,
      rating,
      price,
      tags,
      image: getPropertyImages(raw)[0] ?? "",
    };
  }

  const fetchPropertiesData = async () => {
    try {
      setLoading(true);
      setError(null);

      const params: Record<string, string | number | boolean> = {};

      if (bedrooms && bedrooms !== "Any") {
        params.bedrooms = bedrooms.replace("+", "");
      }
      const totalGuests = Number(adults) + Number(children);
      if (totalGuests > 0) {
        params.guests = totalGuests;
      }
      if (minPrice > 1000) {
        params.minPrice = minPrice;
      }
      if (maxPrice < 20000) {
        params.maxPrice = maxPrice;
      }
      if (selectedAmenities && selectedAmenities.length > 0) {
        params.amenities = selectedAmenities.join(",");
      }
      if (debouncedQuery !== "") {
        params.keyword = debouncedQuery;
      }

      const response = await searchProperties(params);
      let fetchedList: BackendProperty[] = [];

      if (response && response.data) {
        if (Array.isArray(response.data)) {
          fetchedList = response.data;
        } else {
          fetchedList = response.data.data ?? [];
        }
      }

      const mapped = fetchedList.map(mapBackendPropertyToLocal);
      setProperties(mapped);
    } catch (err) {
      console.error("Failed to load filter properties:", err);
      setError("Failed to fetch properties. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPropertiesData();
  }, [bedrooms, adults, children, minPrice, maxPrice, partyAllowed, petsAllowed, mixedGroups, selectedAmenities, debouncedQuery]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        .filters-page, .filters-page *, .filters-page *::before, .filters-page *::after {
          box-sizing: border-box;
        }
        .filters-page {
          font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        .bedroom-btn:hover { border-color: #1B2A41 !important; }
        .amenity-btn:hover { border-color: #1B2A41 !important; color: #1B2A41 !important; }
        .preview-card:hover { box-shadow: 0 8px 24px rgba(0,0,0,0.08) !important; transform: translateY(-4px); }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #E0D9CF; border-radius: 4px; }
        
        .price-slider-min::-webkit-slider-thumb {
          -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%;
          background: #1B2A41; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.1); cursor: pointer;
        }
        .price-slider-max::-webkit-slider-thumb {
          -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%;
          background: #1B2A41; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.1); cursor: pointer;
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
               <Search style={{ position: "absolute", left: 18, top: "50%", transform: "translateY(-50%)", width: 16, height: 16, color: "#9CA3AF", pointerEvents: "none" }} />
               <input
                 type="text"
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 placeholder="Search destinations, resorts, or villas"
                 style={{
                   width: "100%", padding: "14px 20px 14px 44px",
                   borderRadius: 30, border: "none", background: "white",
                   fontSize: 13, color: "#1A1A1A",
                   outline: "none", fontFamily: "inherit",
                   boxShadow: "0 1px 4px rgba(0,0,0,0.02)"
                 }}
               />
            </div>

            {/* Profile */}
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <Settings style={{ width: 20, height: 20, color: "#9CA3AF", cursor: "pointer" }} />
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontSize: 13.5, fontWeight: 700, color: "#1A1A1A", margin: 0, lineHeight: 1.2 }}>Tokayasser</p>
                  <p style={{ fontSize: 11, color: "#9CA3AF", margin: 0 }}>Personal account</p>
                </div>
                <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80" alt="Avatar" style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }} />
              </div>
            </div>
          </div>

          {/* ── CONTENT (Filters + Grid) ── */}
          <div style={{ display: "flex", gap: 28, flex: 1, minHeight: 0 }}>
            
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
                height: "fit-content",
              }}
            >
              {/* Header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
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
              <section style={{ marginBottom: 32 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                  <span style={{ fontSize: 14, color: "#9CA3AF" }}>🛏</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#9CA3AF", letterSpacing: "0.08em", textTransform: "uppercase" }}>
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
                        width: 42, height: 42, borderRadius: "50%",
                        border: "1px solid", borderColor: bedrooms === b ? "#1B2A41" : "#E5E1DA",
                        background: bedrooms === b ? "#1B2A41" : "white",
                        color: bedrooms === b ? "white" : "#4B5563",
                        fontSize: 13, fontWeight: 600, cursor: "pointer",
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
              <section style={{ marginBottom: 32 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                  <span style={{ fontSize: 14, color: "#9CA3AF" }}>👤</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#9CA3AF", letterSpacing: "0.08em", textTransform: "uppercase" }}>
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
                      marginBottom: i === 0 ? 18 : 0,
                    }}
                  >
                    <div>
                      <p style={{ fontSize: 13.5, fontWeight: 700, color: "#1A1A1A", margin: "0 0 2px" }}>{g.label}</p>
                      <p style={{ fontSize: 11, color: "#9CA3AF", margin: 0 }}>{g.sub}</p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <button
                        onClick={() => g.set(Math.max(0, g.val - 1))}
                        style={{
                          width: 32, height: 32, borderRadius: "50%",
                          border: "1px solid #E5E1DA", background: "white",
                          cursor: "pointer", display: "flex", alignItems: "center",
                          justifyContent: "center", color: "#374151",
                        }}
                      >
                        <Minus style={{ width: 14, height: 14 }} />
                      </button>
                      <span style={{ fontSize: 14, fontWeight: 700, color: "#1A1A1A", minWidth: 16, textAlign: "center" }}>
                        {g.val}
                      </span>
                      <button
                        onClick={() => g.set(g.val + 1)}
                        style={{
                          width: 32, height: 32, borderRadius: "50%",
                          border: "none", background: "#1B2A41",
                          cursor: "pointer", display: "flex", alignItems: "center",
                          justifyContent: "center", color: "white",
                        }}
                      >
                        <Plus style={{ width: 14, height: 14 }} />
                      </button>
                    </div>
                  </div>
                ))}
              </section>

              {/* PRICE RANGE */}
              <section style={{ marginBottom: 32 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 14, color: "#9CA3AF" }}>◎</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#9CA3AF", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                      Price Range
                    </span>
                  </div>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: "#C5A572" }}>
                    EGP {fmt(minPrice)} - {fmt(maxPrice)}
                  </span>
                </div>
                
                {/* Range Slider */}
                <div style={{ position: "relative", marginBottom: 8 }}>
                  <div style={{ height: 4, borderRadius: 2, background: "#E5E1DA", position: "relative", margin: "12px 0" }}>
                    <div
                      style={{
                        position: "absolute", left: `${minPct}%`, right: `${100 - maxPct}%`,
                        top: 0, bottom: 0, background: "#C5A572", borderRadius: 2,
                      }}
                    />
                  </div>
                  <input
                    type="range" min={1000} max={20000} step={100} value={minPrice}
                    onChange={(e) => setMinPrice(Math.min(Number(e.target.value), maxPrice - 500))}
                    className="price-slider-min"
                    style={{
                      position: "absolute", top: 0, left: 0, width: "100%",
                      appearance: "none", WebkitAppearance: "none",
                      background: "transparent", cursor: "pointer",
                      zIndex: 2, height: 16, margin: 0,
                    }}
                  />
                  <input
                    type="range" min={1000} max={20000} step={100} value={maxPrice}
                    onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice + 500))}
                    className="price-slider-max"
                    style={{
                      position: "absolute", top: 0, left: 0, width: "100%",
                      appearance: "none", WebkitAppearance: "none",
                      background: "transparent", cursor: "pointer",
                      zIndex: 3, height: 16, margin: 0,
                    }}
                  />
                </div>
                
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <div>
                    <p style={{ fontSize: 9.5, color: "#9CA3AF", margin: "0 0 4px", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 700 }}>Min EGP</p>
                    <p style={{ fontSize: 14, fontWeight: 800, color: "#1A1A1A", margin: 0 }}>{minPrice.toLocaleString()}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontSize: 9.5, color: "#9CA3AF", margin: "0 0 4px", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 700 }}>Max EGP</p>
                    <p style={{ fontSize: 14, fontWeight: 800, color: "#1A1A1A", margin: 0 }}>{maxPrice.toLocaleString()}</p>
                  </div>
                </div>
              </section>

              {/* HOUSE RULES */}
              <section style={{ marginBottom: 32 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
                  <span style={{ fontSize: 14, color: "#9CA3AF" }}>📋</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#9CA3AF", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    House Rules
                  </span>
                </div>
                {[
                  { label: "Party allowed", val: partyAllowed, set: setPartyAllowed },
                  { label: "Pets allowed", val: petsAllowed, set: setPetsAllowed },
                  { label: "Mixed groups OK", val: mixedGroups, set: setMixedGroups },
                ].map((rule, i) => (
                  <div
                    key={rule.label}
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: i < 2 ? 18 : 0 }}
                  >
                    <span style={{ fontSize: 13.5, color: "#1A1A1A", fontWeight: 600 }}>{rule.label}</span>
                    <button
                      onClick={() => rule.set(!rule.val)}
                      style={{
                        width: 44, height: 24, borderRadius: 12, border: "none",
                        background: rule.val ? "#1B2A41" : "#E5E1DA",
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
              <section>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                  <span style={{ fontSize: 14, color: "#9CA3AF" }}>✦</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#9CA3AF", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    Amenities
                  </span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  {AMENITIES.map((a) => {
                    const active = selectedAmenities.includes(a);
                    return (
                      <button
                        key={a}
                        onClick={() => toggleAmenity(a)}
                        className="amenity-btn"
                        style={{
                          padding: "8px 16px", borderRadius: 20,
                          border: "1px solid",
                          borderColor: active ? "#1B2A41" : "#E5E1DA",
                          background: active ? "#1B2A41" : "white",
                          color: active ? "white" : "#4B5563",
                          fontSize: 12.5, fontWeight: 600,
                          cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
                        }}
                      >
                        {a}
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* ── RIGHT: Results Grid ── */}
            <div style={{ flex: 1, paddingBottom: 40 }}>
              
              {/* Header row */}
              <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 24 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 800, color: "#1B2A41", margin: "0 0 6px", letterSpacing: "-0.01em" }}>
                    Coastal Getaways
                  </h1>
                  <p style={{ fontSize: 13, color: "#6B7280", margin: 0 }}>
                    {properties.length} {properties.length === 1 ? "property" : "properties"} results
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                  <span style={{ fontSize: 12.5, color: "#9CA3AF" }}>Sort by:</span>
                  <button
                    style={{
                      display: "flex", alignItems: "center", gap: 8,
                      padding: "8px 14px", borderRadius: 20,
                      border: "1px solid #E5E1DA", background: "white",
                      fontSize: 12.5, fontWeight: 600, color: "#1A1A1A",
                      cursor: "pointer", fontFamily: "inherit",
                    }}
                  >
                    Recommended
                    <ChevronDown style={{ width: 14, height: 14, color: "#9CA3AF" }} />
                  </button>
                </div>
              </div>

              {/* Grid / States */}
              {loading ? (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 340 }}>
                  <span style={{ fontSize: 14, color: "#5E6470", fontWeight: 600 }}>Loading properties...</span>
                </div>
              ) : error ? (
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: 340, color: "#DC2626" }}>
                  <p style={{ fontSize: 14, fontWeight: 600 }}>{error}</p>
                  <button
                    onClick={fetchPropertiesData}
                    style={{
                      marginTop: 12,
                      background: "#1B2A41",
                      color: "white",
                      border: "none",
                      borderRadius: 8,
                      padding: "8px 16px",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      fontWeight: 600,
                    }}
                  >
                    Retry
                  </button>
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
                    No properties match your search
                  </h2>
                  <p style={{ fontSize: 13.5, color: "#6B7280", margin: "0 0 28px", lineHeight: 1.5 }}>
                    Try adjusting your filters or search terms.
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
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
                  {properties.map((p) => (
                    <PropertyCard key={p.id} p={p} />
                  ))}
                </div>
              )}
            </div>

          </div>
        </main>
      </div>
    </>
  );
}