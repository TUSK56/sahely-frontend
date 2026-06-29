"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import {
  Home, Heart, CalendarDays, Wrench, Wallet, HelpCircle, User, LogOut,
  Search, Star, MapPin, SlidersHorizontal, ChevronDown, SearchX, X, Plus, Minus,
} from "lucide-react";

/* ─────────────── Sidebar nav items ─────────────── */
const navItems = [
  { icon: <Home className="w-5 h-5" />, label: "Home", href: "/renter/dashboard" },
  { icon: <Heart className="w-5 h-5" />, label: "Wishlist", href: "/renter/wishlist" },
  { icon: <CalendarDays className="w-5 h-5" />, label: "My Bookings", href: "/renter/booking" },
  { icon: <Wrench className="w-5 h-5" />, label: "Services", href: "/renter/services" },
  { icon: <Wallet className="w-5 h-5" />, label: "Wallet", href: "/renter/wallet" },
  { icon: <HelpCircle className="w-5 h-5" />, label: "Support", href: "/renter/support" },
  { icon: <User className="w-5 h-5" />, label: "Profile", href: "/renter/profile" },
];

const filters = ["Top rated", "Price", "Newest", "Beachfront"];

/* ─────────────── Types ─────────────── */
interface Badge {
  label: string;
  variant: "default" | "green" | "pink";
}

interface Property {
  id: number;
  title: string;
  area: string;
  distTo: string;
  type: string;
  beds: number;
  guests: number;
  badges: Badge[];
  price: number;
  rating: number;
  reviews: number;
  image: string;
}

/* ─────────────── Property data matching Figma ─────────────── */
const properties: Property[] = [
  {
    id: 1,
    title: "Lagoon Retreat",
    area: "Marassi",
    distTo: "3 min to beach",
    type: "Villa",
    beds: 3,
    guests: 6,
    badges: [
      { label: "Pool", variant: "default" },
      { label: "Pets OK", variant: "green" },
    ],
    price: 6200,
    rating: 4.9,
    reviews: 68,
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
  },
  {
    id: 2,
    title: "Golden Dunes",
    area: "Hacienda Bay",
    distTo: "7 min to beach",
    type: "Chalet",
    beds: 2,
    guests: 4,
    badges: [
      { label: "Dune View", variant: "default" },
      { label: "No pets", variant: "pink" },
    ],
    price: 3800,
    rating: 4.7,
    reviews: 53,
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&q=80",
  },
  {
    id: 3,
    title: "Azure Oasis",
    area: "Almaza Bay",
    distTo: "Front Row",
    type: "Luxury Villa",
    beds: 5,
    guests: 10,
    badges: [
      { label: "Private Beach", variant: "default" },
    ],
    price: 12500,
    rating: 5.0,
    reviews: 120,
    image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80",
  },
  {
    id: 4,
    title: "Sunset Loft",
    area: "Telal",
    distTo: "5 min walk",
    type: "Loft",
    beds: 1,
    guests: 2,
    badges: [
      { label: "Pets OK", variant: "green" },
    ],
    price: 2400,
    rating: 4.5,
    reviews: 41,
    image: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80",
  },
  {
    id: 5,
    title: "Royal Palms Villa",
    area: "Sidi Heneish",
    distTo: "2 min walk",
    type: "Villa",
    beds: 4,
    guests: 8,
    badges: [
      { label: "Beachfront", variant: "default" },
      { label: "Pool", variant: "default" },
    ],
    price: 8500,
    rating: 4.9,
    reviews: 72,
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
  },
  {
    id: 6,
    title: "Coral Cove Chalet",
    area: "Fouka Bay",
    distTo: "4 min to beach",
    type: "Chalet",
    beds: 2,
    guests: 5,
    badges: [
      { label: "Garden View", variant: "default" },
      { label: "Pets OK", variant: "green" },
    ],
    price: 4100,
    rating: 4.7,
    reviews: 38,
    image: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80",
  },
  {
    id: 7,
    title: "The White House",
    area: "Cesar",
    distTo: "Front Row",
    type: "Villa",
    beds: 6,
    guests: 12,
    badges: [
      { label: "Infinity Pool", variant: "default" },
      { label: "Private Chef", variant: "default" },
    ],
    price: 15200,
    rating: 4.8,
    reviews: 115,
    image: "https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=800&q=80",
  },
  {
    id: 8,
    title: "Silver Sands Penthouse",
    area: "Almaza Bay",
    distTo: "1 min walk",
    type: "Penthouse",
    beds: 3,
    guests: 8,
    badges: [
      { label: "Sea View", variant: "default" },
      { label: "Jacuzzi", variant: "default" },
    ],
    price: 9800,
    rating: 5.0,
    reviews: 84,
    image: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=800&q=80",
  },
];

/* ─────────────── Badge color map ─────────────── */
const badgeStyles: Record<string, React.CSSProperties> = {
  default: {
    background: "#F3F2F0",
    color: "#5E6470",
    border: "none",
  },
  green: {
    background: "#EDFAF0",
    color: "#2E7D32",
    border: "none",
  },
  pink: {
    background: "#FFF0F0",
    color: "#C0392B",
    border: "none",
  },
};

/* ─────────────── Property Card ─────────────── */
function PropertyCard({ property }: { property: Property }) {
  const [wishlisted, setWishlisted] = useState(false);

  return (
    <div
      className="prop-card"
      style={{
        background: "#FFFFFF",
        borderRadius: 14,
        overflow: "hidden",
        boxShadow: "0 1px 6px rgba(0,0,0,0.07)",
        border: "1px solid #EDEBE6",
        display: "flex",
        flexDirection: "column",
        transition: "box-shadow 0.2s, transform 0.2s",
      }}
    >
      {/* ── Image ── */}
      <div style={{ position: "relative", height: 182, overflow: "hidden", flexShrink: 0 }}>
        <img
          src={property.image}
          alt={property.title}
          className="prop-card-img"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transition: "transform 0.5s ease",
            display: "block",
          }}
        />
        {/* Heart */}
        <button
          onClick={() => setWishlisted(!wishlisted)}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            background: "transparent",
            border: "none",
            cursor: "pointer",
            padding: 0,
            lineHeight: 0,
            filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.4))",
          }}
        >
          <Heart
            style={{
              width: 20,
              height: 20,
              fill: wishlisted ? "#E05252" : "rgba(255,255,255,0.9)",
              color: wishlisted ? "#E05252" : "rgba(255,255,255,0.9)",
              transition: "all 0.2s",
            }}
          />
        </button>
      </div>

      {/* ── Body ── */}
      <div style={{ padding: "13px 14px 14px", display: "flex", flexDirection: "column", gap: 7, flex: 1 }}>

        {/* Title + Rating */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 6 }}>
          <span
            style={{
              fontWeight: 700,
              fontSize: 14,
              color: "#1A1A1A",
              lineHeight: 1.3,
              flex: 1,
            }}
          >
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

        {/* Location */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <MapPin style={{ width: 11, height: 11, color: "#9CA3AF", flexShrink: 0 }} />
          <span style={{ fontSize: 11.5, color: "#6B7280" }}>
            {property.area} · {property.distTo}
          </span>
        </div>

        {/* Combined type · beds · guests pill */}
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

        {/* Feature badges */}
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

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Price + Book Now */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 2 }}>
          <div style={{ lineHeight: 1.2 }}>
            <span style={{ fontWeight: 800, fontSize: 14, color: "#1A1A1A" }}>
              EGP {property.price.toLocaleString()}
            </span>
            <span style={{ fontSize: 11.5, color: "#9CA3AF", fontWeight: 400 }}> / night</span>
          </div>
          <button
            className="book-now-btn"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 700,
              color: "#1A1A1A",
              textDecoration: "underline",
              textUnderlineOffset: 2,
              padding: 0,
              fontFamily: "inherit",
              transition: "color 0.15s",
            }}
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Amenity list ─────────────── */
const AMENITIES = ["Pool", "Wifi", "Beach", "Smart Lock", "AC", "Sea View", "Parking", "BBQ", "Outdoor"];

/* ─────────────── Filters Panel ─────────────── */
function FiltersPanel({
  open,
  onClose,
  onApply,
}: {
  open: boolean;
  onClose: () => void;
  onApply: (count: number) => void;
}) {
  const [bedrooms, setBedrooms] = useState<string>("Any");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(1);
  const [minPrice, setMinPrice] = useState(2400);
  const [maxPrice, setMaxPrice] = useState(5200);
  const [partyAllowed, setPartyAllowed] = useState(true);
  const [petsAllowed, setPetsAllowed] = useState(false);
  const [mixedGroups, setMixedGroups] = useState(true);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(["Pool", "Beach"]);

  const toggleAmenity = (a: string) =>
    setSelectedAmenities((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );

  const clearAll = () => {
    setBedrooms("Any");
    setAdults(2);
    setChildren(1);
    setMinPrice(2400);
    setMaxPrice(5200);
    setPartyAllowed(true);
    setPetsAllowed(false);
    setMixedGroups(true);
    setSelectedAmenities([]);
  };

  const fmt = (n: number) =>
    n >= 1000 ? `EGP ${(n / 1000).toFixed(0)}K` : `EGP ${n}`;

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.25)",
          zIndex: 100,
        }}
      />

      {/* Panel */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 260,
          height: "100vh",
          width: 360,
          background: "white",
          zIndex: 101,
          overflowY: "auto",
          boxShadow: "4px 0 24px rgba(0,0,0,0.12)",
          display: "flex",
          flexDirection: "column",
          animation: "slideInPanel 0.25s ease",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 22px 16px",
            borderBottom: "1px solid #F0EDE8",
            position: "sticky",
            top: 0,
            background: "white",
            zIndex: 2,
          }}
        >
          <span style={{ fontWeight: 700, fontSize: 16, color: "#1A1A1A" }}>Filters</span>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <button
              onClick={clearAll}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: 12.5,
                fontWeight: 600,
                color: "#C5A572",
                textDecoration: "underline",
                padding: 0,
                fontFamily: "inherit",
              }}
            >
              Clear All
            </button>
            <button
              onClick={onClose}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#9CA3AF",
                display: "flex",
                padding: 0,
              }}
            >
              <X style={{ width: 18, height: 18 }} />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div style={{ flex: 1, padding: "20px 22px", display: "flex", flexDirection: "column", gap: 28 }}>

          {/* BEDROOMS */}
          <section>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 10, color: "#9CA3AF" }}>🛏</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#1A1A1A", letterSpacing: "0.06em", textTransform: "uppercase" }}>Bedrooms</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {["Any", "1", "2", "3", "4+"].map((b) => (
                <button
                  key={b}
                  onClick={() => setBedrooms(b)}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    border: "1.5px solid",
                    borderColor: bedrooms === b ? "#1B2A41" : "#E5E1DA",
                    background: bedrooms === b ? "#1B2A41" : "white",
                    color: bedrooms === b ? "white" : "#374151",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "all 0.15s",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {b}
                </button>
              ))}
            </div>
          </section>

          {/* GUESTS */}
          <section>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 10, color: "#9CA3AF" }}>👤</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#1A1A1A", letterSpacing: "0.06em", textTransform: "uppercase" }}>Guests</span>
            </div>
            {[{ label: "Adults", sub: "Aged 5+", val: adults, set: setAdults }, { label: "Children", sub: "", val: children, set: setChildren }].map((g) => (
              <div
                key={g.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingBottom: 14,
                  marginBottom: 14,
                  borderBottom: g.sub ? "1px solid #F0EDE8" : "none",
                }}
              >
                <div>
                  <p style={{ fontSize: 13.5, fontWeight: 600, color: "#1A1A1A", margin: 0 }}>{g.label}</p>
                  {g.sub && <p style={{ fontSize: 11, color: "#9CA3AF", margin: 0 }}>{g.sub}</p>}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <button
                    onClick={() => g.set(Math.max(0, g.val - 1))}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      border: "1.5px solid #E5E1DA",
                      background: "white",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#374151",
                    }}
                  >
                    <Minus style={{ width: 14, height: 14 }} />
                  </button>
                  <span style={{ fontSize: 15, fontWeight: 700, color: "#1A1A1A", minWidth: 20, textAlign: "center" }}>{g.val}</span>
                  <button
                    onClick={() => g.set(g.val + 1)}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      border: "none",
                      background: "#1B2A41",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "white",
                    }}
                  >
                    <Plus style={{ width: 14, height: 14 }} />
                  </button>
                </div>
              </div>
            ))}
          </section>

          {/* PRICE RANGE */}
          <section>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 10, color: "#9CA3AF" }}>◎</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#1A1A1A", letterSpacing: "0.06em", textTransform: "uppercase" }}>Price Range</span>
              </div>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#C5A572" }}>
                {fmt(minPrice)} — {fmt(maxPrice)}
              </span>
            </div>
            <input
              type="range"
              min={1000}
              max={20000}
              step={100}
              value={minPrice}
              onChange={(e) => setMinPrice(Math.min(Number(e.target.value), maxPrice - 500))}
              style={{ width: "100%", accentColor: "#1B2A41", marginBottom: 8 }}
            />
            <input
              type="range"
              min={1000}
              max={20000}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice + 500))}
              style={{ width: "100%", accentColor: "#C5A572" }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
              <div style={{ textAlign: "left" }}>
                <p style={{ fontSize: 10, color: "#9CA3AF", margin: 0, textTransform: "uppercase", letterSpacing: "0.05em" }}>Min EGP</p>
                <p style={{ fontSize: 12, fontWeight: 700, color: "#1A1A1A", margin: 0 }}>{minPrice.toLocaleString()}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: 10, color: "#9CA3AF", margin: 0, textTransform: "uppercase", letterSpacing: "0.05em" }}>Max EGP</p>
                <p style={{ fontSize: 12, fontWeight: 700, color: "#1A1A1A", margin: 0 }}>{maxPrice.toLocaleString()}</p>
              </div>
            </div>
          </section>

          {/* HOUSE RULES */}
          <section>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 10, color: "#9CA3AF" }}>📋</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#1A1A1A", letterSpacing: "0.06em", textTransform: "uppercase" }}>House Rules</span>
            </div>
            {[
              { label: "Party allowed", val: partyAllowed, set: setPartyAllowed },
              { label: "Pets allowed", val: petsAllowed, set: setPetsAllowed },
              { label: "Mixed groups OK", val: mixedGroups, set: setMixedGroups },
            ].map((rule) => (
              <div
                key={rule.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 14,
                }}
              >
                <span style={{ fontSize: 13.5, color: "#374151", fontWeight: 500 }}>{rule.label}</span>
                <button
                  onClick={() => rule.set(!rule.val)}
                  style={{
                    width: 44,
                    height: 24,
                    borderRadius: 12,
                    border: "none",
                    background: rule.val ? "#22C55E" : "#E5E7EB",
                    cursor: "pointer",
                    position: "relative",
                    transition: "background 0.2s",
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      top: 3,
                      left: rule.val ? 22 : 2,
                      width: 18,
                      height: 18,
                      borderRadius: "50%",
                      background: "white",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
                      transition: "left 0.2s",
                    }}
                  />
                </button>
              </div>
            ))}
          </section>

          {/* AMENITIES */}
          <section>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 10, color: "#9CA3AF" }}>✦</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#1A1A1A", letterSpacing: "0.06em", textTransform: "uppercase" }}>Amenities</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {AMENITIES.map((a) => {
                const active = selectedAmenities.includes(a);
                return (
                  <button
                    key={a}
                    onClick={() => toggleAmenity(a)}
                    style={{
                      padding: "7px 16px",
                      borderRadius: 20,
                      border: "1.5px solid",
                      borderColor: active ? "#1B2A41" : "#E5E1DA",
                      background: active ? "#1B2A41" : "white",
                      color: active ? "white" : "#374151",
                      fontSize: 12.5,
                      fontWeight: active ? 700 : 500,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      transition: "all 0.15s",
                    }}
                  >
                    {a}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Show Results button */}
        <div
          style={{
            padding: "16px 22px 24px",
            borderTop: "1px solid #F0EDE8",
            position: "sticky",
            bottom: 0,
            background: "white",
          }}
        >
          <button
            onClick={() => {
              onApply(24);
              onClose();
            }}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: 12,
              background: "#1B2A41",
              color: "white",
              border: "none",
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 700,
              fontFamily: "inherit",
              transition: "background 0.15s",
            }}
            className="show-results-btn"
          >
            Show 24 Results
          </button>
        </div>
      </div>
    </>
  );
}

/* ─────────────── Main Page ─────────────── */
export default function SearchPage() {
  const [activeFilter, setActiveFilter] = useState("Top rated");
  const [searchQuery, setSearchQuery] = useState("Beachfront villas");
  const [activeNav, setActiveNav] = useState("Home");
 const router = useRouter();
const [filtersOpen, setFiltersOpen] = useState(false);

  /* ── Filter properties by search query ── */
  const filteredProperties = searchQuery.trim() === ""
    ? properties
    : properties.filter((p) => {
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.area.toLowerCase().includes(q) ||
          p.type.toLowerCase().includes(q) ||
          p.badges.some((b) => b.label.toLowerCase().includes(q)) ||
          p.distTo.toLowerCase().includes(q)
        );
      });

  const clearFilters = () => {
    setSearchQuery("");
    setActiveFilter("Top rated");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

        * { box-sizing: border-box; }

        .prop-card:hover {
          box-shadow: 0 8px 24px rgba(0,0,0,0.11) !important;
          transform: translateY(-2px);
        }
        .prop-card:hover .prop-card-img {
          transform: scale(1.05);
        }
        .book-now-btn:hover { color: #C5A572 !important; }
        .clear-filters-btn:hover { background: #243652 !important; }
        .show-results-btn:hover { background: #243652 !important; }
        @keyframes slideInPanel {
          from { transform: translateX(-100%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
        .filter-pill:hover {
          border-color: #1B2A41 !important;
          color: #1B2A41 !important;
        }
        .sidebar-link:hover {
          background: #F5F3EF !important;
          color: #1A1A1A !important;
        }
        .search-input:focus { border-color: #C5A572 !important; }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #E0D9CF; border-radius: 4px; }
      `}</style>

       <FiltersPanel
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        onApply={(count) => console.log(`${count} results`)}
      />
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          background: "#FAFAF8",
          fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
        }}
      >
        {/* ══════════════ SIDEBAR ══════════════ */}
        <aside
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            height: "100vh",
            width: 260,
            background: "white",
            display: "flex",
            flexDirection: "column",
            zIndex: 40,
            borderRight: "1px solid #F0EDE8",
          }}
        >
          {/* Logo */}
          <div style={{ padding: "22px 24px 16px", display: "flex", alignItems: "center", gap: 10 }}>
            <Image src={sahelyLogo} alt="Sahely" width={32} height={32} style={{ objectFit: "contain" }} />
            <span
              style={{
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: "#C5A572",
              }}
            >
              Sahely
            </span>
          </div>

          {/* Welcome card */}
          <div
            style={{
              margin: "0 14px 18px",
              background: "#1B2A41",
              borderRadius: 16,
              padding: "18px 18px 16px",
            }}
          >
            <p
              style={{
                color: "#C5A572",
                fontSize: 9,
                fontWeight: 800,
                marginBottom: 6,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
              }}
            >
              TODAY
            </p>
            <p style={{ color: "white", fontSize: 16, fontWeight: 700, lineHeight: 1.35, marginBottom: 8 }}>
              Welcome back,
              <br />
              toka
            </p>
            <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 10.5, lineHeight: 1.6 }}>
              &ldquo;Experience coastal luxury, tailored to your lifestyle. Your seamless stay begins here.&rdquo;
            </p>
          </div>

          {/* Nav */}
          <nav
            style={{
              flex: 1,
              padding: "0 12px",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            {navItems.map((item) => {
              const isActive = item.label === activeNav;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setActiveNav(item.label)}
                  className="sidebar-link"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "10px 14px",
                    borderRadius: 12,
                    textDecoration: "none",
                    fontWeight: isActive ? 700 : 500,
                    fontSize: 13.5,
                    color: isActive ? "#1B2A41" : "#5E6470",
                    background: isActive ? "#C5A572" : "transparent",
                    transition: "all 0.15s",
                  }}
                >
                  <span style={{ color: isActive ? "#1B2A41" : "#5E6470", display: "flex" }}>
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Logout */}
          <div style={{ padding: "10px 12px 22px" }}>
            <button
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "11px 16px",
                borderRadius: 12,
                background: "#1B2A41",
                color: "white",
                border: "none",
                cursor: "pointer",
                fontSize: 13.5,
                fontWeight: 600,
                fontFamily: "inherit",
              }}
            >
              <LogOut style={{ width: 18, height: 18 }} />
              Logout
            </button>
          </div>
        </aside>

        {/* ══════════════ MAIN ══════════════ */}
        <main style={{ marginLeft: 260, flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

          {/* ── Navbar ── */}
          <header
            style={{
              position: "sticky",
              top: 0,
              zIndex: 30,
              background: "rgba(250,250,248,0.97)",
              backdropFilter: "blur(8px)",
              borderBottom: "1px solid #F0EDE8",
              padding: "11px 28px",
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div style={{ flex: 1, maxWidth: 460, position: "relative" }}>
              <Search
                style={{
                  position: "absolute",
                  left: 14,
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: 15,
                  height: 15,
                  color: "#9CA3AF",
                  pointerEvents: "none",
                }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Reach front villas"
                className="search-input"
                style={{
                  width: "100%",
                  paddingLeft: 38,
                  paddingRight: 44,
                  paddingTop: 9,
                  paddingBottom: 9,
                  background: "white",
                  border: "1px solid #EDEBE6",
                  borderRadius: 24,
                  fontSize: 13,
                  color: "#1A1A1A",
                  outline: "none",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                  fontFamily: "inherit",
                  transition: "border-color 0.15s",
                }}
              />
              <button
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#9CA3AF",
                  display: "flex",
                  padding: 0,
                }}
              >
                <SlidersHorizontal style={{ width: 15, height: 15 }} />
              </button>
            </div>

            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#1A1A1A", lineHeight: 1.2, margin: 0 }}>
                  Tokayasser
                </p>
                <p style={{ fontSize: 11, color: "#9CA3AF", margin: 0 }}>Personal account</p>
              </div>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  overflow: "hidden",
                  flexShrink: 0,
                  border: "2px solid #F0EDE8",
                }}
              >
                <img
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80"
                  alt="Avatar"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            </div>
          </header>

          {/* ── Page content ── */}
          <div style={{ padding: "20px 28px 48px" }}>

            {/* Filter pills row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 20,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {filters.map((f) => (
                  <button
                    key={f}
                    onClick={() => setActiveFilter(f)}
                    className="filter-pill"
                    style={{
                      padding: "7px 18px",
                      borderRadius: 20,
                      border: "1.5px solid",
                      borderColor: activeFilter === f ? "#1B2A41" : "#E5E1DA",
                      background: activeFilter === f ? "#1B2A41" : "white",
                      color: activeFilter === f ? "white" : "#5E6470",
                      fontSize: 12.5,
                      fontWeight: activeFilter === f ? 700 : 500,
                      cursor: "pointer",
                      transition: "all 0.15s",
                      fontFamily: "inherit",
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <button
  onClick={() => setFiltersOpen(true)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 18px",
                  borderRadius: 20,
                  border: "1.5px solid #E5E1DA",
                  background: "white",
                  color: "#374151",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  transition: "all 0.15s",
                }}
              >
                <SlidersHorizontal  />
  Filters
</button>
            </div>

            {/* Results count + sort — only show when there are results */}
            {filteredProperties.length > 0 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 20,
                }}
              >
                <h1 style={{ fontSize: 21, fontWeight: 800, color: "#1A1A1A", margin: 0 }}>
                  <span style={{ color: "#C5A572" }}>{filteredProperties.length}</span>
                  {" "}stays in North Coast
                </h1>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{ fontSize: 12.5, color: "#6B7280" }}>Sort by:</span>
                  <button
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 3,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: "#1A1A1A",
                      fontFamily: "inherit",
                      padding: 0,
                    }}
                  >
                    Rating
                    <ChevronDown style={{ width: 14, height: 14, color: "#9CA3AF" }} />
                  </button>
                </div>
              </div>
            )}

            {/* ── Empty state ── */}
            {filteredProperties.length === 0 ? (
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
                {/* Icon */}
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

                {/* Heading */}
                <h2
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    color: "#1A1A1A",
                    margin: "0 0 10px",
                    lineHeight: 1.3,
                  }}
                >
                  No properties match your search
                </h2>

                {/* Subtitle */}
                <p
                  style={{
                    fontSize: 13.5,
                    color: "#6B7280",
                    margin: "0 0 28px",
                    lineHeight: 1.5,
                  }}
                >
                  Try adjusting your filters or search terms.
                </p>

                {/* Clear Filters button */}
                <button
                  onClick={clearFilters}
                  style={{
                    background: "#1B2A41",
                    color: "white",
                    border: "none",
                    borderRadius: 10,
                    padding: "11px 28px",
                    fontSize: 13.5,
                    fontWeight: 700,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "background 0.15s",
                  }}
                  className="clear-filters-btn"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              /* ── 4-column grid ── */
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: 18,
                }}
              >
                {filteredProperties.map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
