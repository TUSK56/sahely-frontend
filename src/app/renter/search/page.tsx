"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import {
  Home, Heart, CalendarDays, Wrench, Wallet, HelpCircle, User, LogOut,
  Search, Star, MapPin, SlidersHorizontal, ChevronDown, SearchX, X, Plus, Minus,
  BedDouble, Users, CircleDollarSign, ClipboardList, Sparkles,
} from "lucide-react";
import { isInWishlist, addToWishlist, removeFromWishlist, WishlistItem as StoreWishlistItem } from "@/src/lib/wishlistStore";

/* ─────────────── Types ─────────────── */
interface Badge {
  label: string;
  variant: "default" | "green" | "pink";
}

interface Property {
  id: string | number;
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
  guestFavourite?: boolean;
}

/* ─────────────── Property data matching Figma ─────────────── */
const properties: Property[] = [
  {
    id: "figma-s7",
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
    guestFavourite: true,
  },
  {
    id: "figma-s8",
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
    id: "figma-s9",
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
    guestFavourite: true,
  },
  {
    id: "figma-s10",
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
    id: "figma-s11",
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
    guestFavourite: true,
  },
  {
    id: "figma-s12",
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
    id: "figma-f2",
    title: "The White House",
    area: "Cesar",
    distTo: "Front Row",
    type: "Villa",
    beds: 6,
    guests: 12,
    badges: [
      { label: "Infinity Pool", variant: "default" },
    ],
    price: 15200,
    rating: 4.8,
    reviews: 115,
    image: "https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=800&q=80",
  },
  {
    id: "figma-b1-silver",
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
    guestFavourite: true,
  },
];

/* ─────────────── Badge color map ─────────────── */
const badgeStyles: Record<string, React.CSSProperties> = {
  default: { background: "#F3F2F0", color: "#5E6470" },
  green:   { background: "#EDFAF0", color: "#2E7D32" },
  pink:    { background: "#FFF0F0", color: "#C0392B" },
};

/* ─────────────── Property Card ─────────────── */
function PropertyCard({ property }: { property: Property }) {
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    setWishlisted(isInWishlist(property.id));
    const handleUpdate = () => {
      setWishlisted(isInWishlist(property.id));
    };
    window.addEventListener("wishlist-updated", handleUpdate);
    return () => window.removeEventListener("wishlist-updated", handleUpdate);
  }, [property.id]);

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (wishlisted) {
      removeFromWishlist(property.id);
    } else {
      const wishlistItem: StoreWishlistItem = {
        id: property.id,
        title: property.title,
        location: `${property.area}, North Coast`,
        price: property.price,
        rating: property.rating,
        image: property.image,
        beds: property.beds,
        baths: property.beds > 1 ? property.beds - 1 : 1,
        pool: property.badges.some((b) => b.label.toLowerCase().includes("pool")),
        badge: property.guestFavourite ? "GUEST FAVOURITE" : undefined,
        availability: property.distTo || "Available Anytime",
        availabilityStatus: "anytime",
        comment: "Tokayasser: \"Excellent location and view!\"",
        category: property.title.includes("White House") ? "Family Reunions" : "Summer '24 Retreats",
      };
      addToWishlist(wishlistItem);
      router.push("/renter/wishlist");
    }
  };

  return (
    <div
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
      {/* ── Image ── */}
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

        {/* Gradient overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to bottom, rgba(0,0,0,0.12) 0%, transparent 40%, rgba(0,0,0,0.18) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Guest Favourite badge */}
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

        {/* Heart button */}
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

      {/* ── Body ── */}
      <div style={{ padding: "13px 14px 14px", display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>

        {/* Title + Rating */}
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

        {/* Location */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <MapPin style={{ width: 11, height: 11, color: "#9CA3AF", flexShrink: 0 }} />
          <span style={{ fontSize: 11.5, color: "#6B7280" }}>
            {property.area} · {property.distTo}
          </span>
        </div>

        {/* Type · beds · guests pill */}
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
              EGP {property.price.toLocaleString()}
            </span>
            <span style={{ fontSize: 11.5, color: "#9CA3AF", fontWeight: 400 }}> / night</span>
          </div>
          <Link
            href={`/renter/property/${property.id}`}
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

  const minPct = ((minPrice - 1000) / (20000 - 1000)) * 100;
  const maxPct = ((maxPrice - 1000) / (20000 - 1000)) * 100;

  if (!open) return null;

  /* ── Section header ── */
  const SectionHeader = ({ icon, label }: { icon: React.ReactNode; label: string }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
      <div
        style={{
          width: 22,
          height: 22,
          borderRadius: 6,
          background: "#F3F2F0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#6B7280",
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <span
        style={{
          fontSize: 11,
          fontWeight: 800,
          color: "#374151",
          letterSpacing: "0.09em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );

  /* ── Toggle ── */
  const Toggle = ({ value, onChange }: { value: boolean; onChange: () => void }) => (
    <button
      onClick={onChange}
      role="switch"
      aria-checked={value}
      style={{
        width: 50,
        height: 28,
        borderRadius: 14,
        border: "none",
        background: value ? "#22C55E" : "#D1D5DB",
        cursor: "pointer",
        position: "relative",
        transition: "background 0.22s ease",
        flexShrink: 0,
        padding: 0,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 3,
          left: value ? 25 : 3,
          width: 22,
          height: 22,
          borderRadius: "50%",
          background: "white",
          boxShadow: "0 2px 6px rgba(0,0,0,0.22)",
          transition: "left 0.22s ease",
          display: "block",
        }}
      />
    </button>
  );

  return (
    <div
      style={{
        position: "fixed",
        left: 260,
        top: 0,
        height: "100vh",
        width: 380,
        background: "#FFFFFF",
        zIndex: 20,
        overflowY: "auto",
        borderRight: "1px solid #EDEBE6",
        boxShadow: "1px 0 0 rgba(0,0,0,0.02)",
        display: "flex",
        flexDirection: "column",
        animation: "slideInPanel 0.28s cubic-bezier(0.22,1,0.36,1)",
        flexShrink: 0,
      }}
    >
        {/* ── Header ── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "22px 24px 18px",
            borderBottom: "1px solid #F0EDE8",
            position: "sticky",
            top: 0,
            background: "white",
            zIndex: 2,
          }}
        >
          <span style={{ fontWeight: 800, fontSize: 18, color: "#1A1A1A" }}>Filters</span>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button
              onClick={clearAll}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
                color: "#C5A572",
                padding: 0,
                fontFamily: "inherit",
              }}
            >
              Clear All
            </button>
            <button
              onClick={onClose}
              style={{
                background: "#F3F2F0",
                border: "none",
                cursor: "pointer",
                color: "#6B7280",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 30,
                height: 30,
                borderRadius: "50%",
                padding: 0,
                transition: "background 0.15s",
              }}
            >
              <X style={{ width: 16, height: 16 }} />
            </button>
          </div>
        </div>

        {/* ── Body ── */}
        <div style={{ flex: 1, padding: "24px 24px 0", display: "flex", flexDirection: "column" }}>

          {/* BEDROOMS */}
          <div style={{ paddingBottom: 24, borderBottom: "1px solid #F0EDE8", marginBottom: 24 }}>
            <SectionHeader icon={<BedDouble size={13} />} label="Bedrooms" />
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button
                onClick={() => setBedrooms("Any")}
                style={{
                  height: 40, padding: "0 18px", borderRadius: 20,
                  border: "1.5px solid",
                  borderColor: bedrooms === "Any" ? "#1B2A41" : "#E5E1DA",
                  background: bedrooms === "Any" ? "#1B2A41" : "white",
                  color: bedrooms === "Any" ? "white" : "#4B5563",
                  fontSize: 13, fontWeight: 600, cursor: "pointer",
                  fontFamily: "inherit", transition: "all 0.15s", flexShrink: 0,
                }}
              >
                Any
              </button>
              {["1", "2", "3", "4+"].map((b) => (
                <button
                  key={b}
                  onClick={() => setBedrooms(b)}
                  style={{
                    width: 40, height: 40, borderRadius: "50%",
                    border: "1.5px solid",
                    borderColor: bedrooms === b ? "#1B2A41" : "#E5E1DA",
                    background: bedrooms === b ? "#1B2A41" : "white",
                    color: bedrooms === b ? "white" : "#4B5563",
                    fontSize: 13, fontWeight: 600, cursor: "pointer",
                    fontFamily: "inherit", transition: "all 0.15s",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* GUESTS */}
          <div style={{ paddingBottom: 24, borderBottom: "1px solid #F0EDE8", marginBottom: 24 }}>
            <SectionHeader icon={<Users size={13} />} label="Guests" />
            {[
              { label: "Adults", sub: "Aged 5+", val: adults, set: setAdults },
              { label: "Children", sub: "", val: children, set: setChildren },
            ].map((g, idx, arr) => (
              <div
                key={g.label}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  paddingBottom: idx < arr.length - 1 ? 18 : 0,
                  marginBottom: idx < arr.length - 1 ? 18 : 0,
                  borderBottom: idx < arr.length - 1 ? "1px solid #F7F6F3" : "none",
                }}
              >
                <div>
                  <p style={{ fontSize: 14, fontWeight: 600, color: "#1A1A1A", margin: 0, lineHeight: 1.4 }}>{g.label}</p>
                  {g.sub && <p style={{ fontSize: 11.5, color: "#9CA3AF", margin: 0 }}>{g.sub}</p>}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <button
                    onClick={() => g.set(Math.max(0, g.val - 1))}
                    style={{
                      width: 34, height: 34, borderRadius: "50%",
                      border: "1.5px solid #E5E1DA", background: "white",
                      cursor: "pointer", display: "flex", alignItems: "center",
                      justifyContent: "center", color: "#374151", transition: "border-color 0.15s",
                    }}
                  >
                    <Minus style={{ width: 14, height: 14 }} />
                  </button>
                  <span style={{ fontSize: 16, fontWeight: 700, color: "#1A1A1A", minWidth: 22, textAlign: "center" }}>
                    {g.val}
                  </span>
                  <button
                    onClick={() => g.set(g.val + 1)}
                    style={{
                      width: 34, height: 34, borderRadius: "50%",
                      border: "none", background: "#1B2A41",
                      cursor: "pointer", display: "flex", alignItems: "center",
                      justifyContent: "center", color: "white", transition: "background 0.15s",
                    }}
                  >
                    <Plus style={{ width: 14, height: 14 }} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* PRICE RANGE */}
          <div style={{ paddingBottom: 24, borderBottom: "1px solid #F0EDE8", marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 22, height: 22, borderRadius: 6, background: "#F3F2F0", display: "flex", alignItems: "center", justifyContent: "center", color: "#6B7280" }}>
                  <CircleDollarSign size={13} />
                </div>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#374151", letterSpacing: "0.09em", textTransform: "uppercase" }}>
                  Price Range
                </span>
              </div>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: "#C5A572" }}>
                EGP {Math.round(minPrice / 1000)}K — EGP {Math.round(maxPrice / 1000)}K
              </span>
            </div>

            {/* Dual-track slider */}
            <div style={{ position: "relative", marginBottom: 8 }}>
              <div style={{ height: 5, borderRadius: 3, background: "#E5E1DA", position: "relative", margin: "12px 0" }}>
                <div
                  style={{
                    position: "absolute",
                    left: `${minPct}%`,
                    right: `${100 - maxPct}%`,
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

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}>
              <div>
                <p style={{ fontSize: 10, color: "#9CA3AF", margin: "0 0 2px", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>
                  MIN EGP
                </p>
                <p style={{ fontSize: 14, fontWeight: 700, color: "#1A1A1A", margin: 0 }}>
                  {minPrice.toLocaleString()}
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: 10, color: "#9CA3AF", margin: "0 0 2px", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>
                  MAX EGP
                </p>
                <p style={{ fontSize: 14, fontWeight: 700, color: "#1A1A1A", margin: 0 }}>
                  {maxPrice.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* HOUSE RULES */}
          <div style={{ paddingBottom: 24, borderBottom: "1px solid #F0EDE8", marginBottom: 24 }}>
            <SectionHeader icon={<ClipboardList size={13} />} label="House Rules" />
            {[
              { label: "Party allowed", val: partyAllowed, set: setPartyAllowed },
              { label: "Pets allowed", val: petsAllowed, set: setPetsAllowed },
              { label: "Mixed groups OK", val: mixedGroups, set: setMixedGroups },
            ].map((rule, idx, arr) => (
              <div
                key={rule.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingBottom: idx < arr.length - 1 ? 16 : 0,
                  marginBottom: idx < arr.length - 1 ? 16 : 0,
                  borderBottom: idx < arr.length - 1 ? "1px solid #F7F6F3" : "none",
                }}
              >
                <span style={{ fontSize: 14, color: "#1A1A1A", fontWeight: 500 }}>{rule.label}</span>
                <Toggle value={rule.val} onChange={() => rule.set(!rule.val)} />
              </div>
            ))}
          </div>

          {/* AMENITIES */}
          <div style={{ paddingBottom: 24 }}>
            <SectionHeader icon={<Sparkles size={13} />} label="Amenities" />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {AMENITIES.map((a) => {
                const active = selectedAmenities.includes(a);
                return (
                  <button
                    key={a}
                    onClick={() => toggleAmenity(a)}
                    style={{
                      padding: "7px 15px",
                      borderRadius: 20,
                      border: "1.5px solid",
                      borderColor: active ? "#1B2A41" : "#E5E1DA",
                      background: active ? "#1B2A41" : "white",
                      color: active ? "white" : "#4B5563",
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
          </div>
        </div>

        {/* ── Footer: Show Results ── */}
        <div
          style={{
            padding: "20px 24px 28px",
            borderTop: "1px solid #F0EDE8",
            position: "sticky",
            bottom: 0,
            background: "white",
          }}
        >
          <button
            onClick={() => { onApply(24); onClose(); }}
            className="show-results-btn"
            style={{
              width: "100%",
              padding: "15px",
              borderRadius: 14,
              background: "linear-gradient(135deg, #1B2A41 0%, #243652 100%)",
              color: "white",
              border: "none",
              cursor: "pointer",
              fontSize: 14.5,
              fontWeight: 700,
              fontFamily: "inherit",
              transition: "opacity 0.15s, transform 0.15s",
              letterSpacing: "0.02em",
              boxShadow: "0 4px 16px rgba(27,42,65,0.28)",
            }}
          >
            Show 24 Results
          </button>
        </div>
    </div>
  );
}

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

const filterTabs = ["Top rated", "Price", "Newest", "Beachfront"];

/* ─────────────── Search page content (uses useSearchParams, must be wrapped in Suspense) ─────────────── */
function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [activeFilter, setActiveFilter] = useState("Top rated");
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeNav, setActiveNav] = useState("Home");
  const [filtersOpen, setFiltersOpen] = useState(false);

  /* ── Keep the input in sync if the URL's ?q= changes (e.g. searching again from the Navbar) ── */
  useEffect(() => {
    setSearchQuery(searchParams.get("q") ?? "");
  }, [searchParams]);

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

  /* ── "Clear Filters" now navigates to the dedicated filters page instead of clearing the query ── */
  const clearFilters = () => {
    router.push("/renter/search/filters");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .book-now-btn:hover {
          background: #243652 !important;
          transform: translateY(-1px);
        }
        .show-results-btn:hover { background: #243652 !important; }
        .clear-btn:hover { background: #243652 !important; }

        @keyframes slideInPanel {
          from { transform: translateX(-20px); opacity: 0; }
          to   { transform: translateX(0);     opacity: 1; }
        }

        .filter-pill-btn:hover {
          border-color: #1B2A41 !important;
          color: #1B2A41 !important;
        }

        .sidebar-link:hover {
          background: rgba(197,165,114,0.1) !important;
          color: #1A1A1A !important;
        }

        .search-input:focus {
          border-color: #C5A572 !important;
          box-shadow: 0 0 0 3px rgba(197,165,114,0.12) !important;
          outline: none;
        }

        .filters-trigger:hover {
          border-color: #1B2A41 !important;
          color: #1B2A41 !important;
        }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #E0D9CF; border-radius: 4px; }

        /* ── Price range slider thumbs ── */
        .price-slider-min::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 18px; height: 18px;
          border-radius: 50%;
          background: #1B2A41;
          border: 2.5px solid white;
          box-shadow: 0 2px 8px rgba(27,42,65,0.35);
          cursor: pointer;
        }
        .price-slider-max::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 18px; height: 18px;
          border-radius: 50%;
          background: #C5A572;
          border: 2.5px solid white;
          box-shadow: 0 2px 8px rgba(197,165,114,0.45);
          cursor: pointer;
        }
        .price-slider-min::-moz-range-thumb {
          width: 18px; height: 18px;
          border-radius: 50%;
          background: #1B2A41;
          border: 2.5px solid white;
          box-shadow: 0 2px 8px rgba(27,42,65,0.35);
          cursor: pointer;
        }
        .price-slider-max::-moz-range-thumb {
          width: 18px; height: 18px;
          border-radius: 50%;
          background: #C5A572;
          border: 2.5px solid white;
          box-shadow: 0 2px 8px rgba(197,165,114,0.45);
          cursor: pointer;
        }
        .show-results-btn:hover { opacity: 0.88 !important; }
      `}</style>

      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          background: "#F7F6F3",
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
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
                fontSize: 15,
                fontWeight: 800,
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
              background: "linear-gradient(135deg, #1B2A41 0%, #243652 100%)",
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
                    color: isActive ? "white" : "#5E6470",
                    background: isActive ? "#1B2A41" : "transparent",
                    transition: "all 0.15s",
                  }}
                >
                  <span style={{ color: isActive ? "#C5A572" : "#5E6470", display: "flex" }}>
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
                background: "#F5F3EF",
                color: "#374151",
                border: "none",
                cursor: "pointer",
                fontSize: 13.5,
                fontWeight: 600,
                fontFamily: "inherit",
                transition: "background 0.15s",
              }}
            >
              <LogOut style={{ width: 18, height: 18, color: "#6B7280" }} />
              Logout
            </button>
          </div>
        </aside>

        {/* ══════════════ FILTERS (inline, not an overlay) ══════════════ */}
        <FiltersPanel
          open={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          onApply={(count) => console.log(`${count} results`)}
        />

        {/* ══════════════ MAIN ══════════════ */}
        <main
          style={{
            marginLeft: 260 + (filtersOpen ? 380 : 0),
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
            transition: "margin-left 0.28s cubic-bezier(0.22,1,0.36,1)",
          }}
        >

          {/* ── Navbar / Header ── */}
          <header
            style={{
              position: "sticky",
              top: 0,
              zIndex: 30,
              background: "rgba(247,246,243,0.97)",
              backdropFilter: "blur(10px)",
              borderBottom: "1px solid #EDEBE6",
              padding: "12px 28px",
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            {/* Search bar */}
            <div style={{ flex: 1, maxWidth: 480, position: "relative" }}>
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
                placeholder="Beachfront villas"
                className="search-input"
                style={{
                  width: "100%",
                  paddingLeft: 40,
                  paddingRight: 44,
                  paddingTop: 10,
                  paddingBottom: 10,
                  background: "white",
                  border: "1.5px solid #EDEBE6",
                  borderRadius: 28,
                  fontSize: 13,
                  color: "#1A1A1A",
                  outline: "none",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                  fontFamily: "inherit",
                  transition: "border-color 0.15s, box-shadow 0.15s",
                }}
              />
              {/* Small sliders icon inside search */}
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
                  padding: 4,
                }}
              >
                <SlidersHorizontal style={{ width: 14, height: 14 }} />
              </button>
            </div>

            {/* User info */}
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#1A1A1A", lineHeight: 1.2 }}>
                  Tokayasser
                </p>
                <p style={{ fontSize: 11, color: "#9CA3AF" }}>Personal account</p>
              </div>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  overflow: "hidden",
                  flexShrink: 0,
                  border: "2px solid #EDEBE6",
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

            {/* ── Single unified filter bar: tabs + divider + Filters button ── */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "white",
                borderRadius: 32,
                padding: "4px 5px",
                border: "1px solid #EDEBE6",
                boxShadow: "0 1px 6px rgba(0,0,0,0.07)",
                marginBottom: 20,
                gap: 2,
               width: "100%",
              }}
            >
              {/* Filter tab pills */}
              {filterTabs.map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className="filter-pill-btn"
                  style={{
                    padding: "7px 18px",
                    borderRadius: 24,
                    border: "none",
                    background: activeFilter === f ? "#1B2A41" : "transparent",
                    color: activeFilter === f ? "white" : "#5E6470",
                    fontSize: 12.5,
                    fontWeight: activeFilter === f ? 700 : 500,
                    cursor: "pointer",
                    transition: "all 0.15s",
                    fontFamily: "inherit",
                    whiteSpace: "nowrap",
                  }}
                >
                  {f}
                </button>
              ))}

              {/* Vertical divider */}
              <div
                style={{
                  width: 1,
                  height: 20,
                  background: "#EDEBE6",
                   marginLeft: "auto",
                  marginRight: 6,
                  flexShrink: 0,
                }}
              />

              {/* Filters button — inside same bar, toggles the inline panel */}
              <button
                onClick={() => setFiltersOpen((o) => !o)}
                className="filters-trigger"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 16px",
                  borderRadius: 24,
                  border: "none",
                  background: filtersOpen ? "#1B2A41" : "transparent",
                  color: filtersOpen ? "white" : "#374151",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  transition: "all 0.15s",
                }}
              >
                <SlidersHorizontal style={{ width: 14, height: 14, color: filtersOpen ? "#C5A572" : "#C5A572" }} />
                Filters
              </button>
            </div>

            {/* ── Results count + Sort ── */}
            {filteredProperties.length > 0 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 20,
                }}
              >
                <h1 style={{ fontSize: 26, fontWeight: 800, color: "#1A1A1A", lineHeight: 1.2 }}>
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
                  onClick={clearFilters}
                  className="clear-btn"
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
              /* ── Responsive results grid (reflows automatically when the filters panel takes up space) ── */
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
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

/* ─────────────── Default export: wraps content in Suspense (required by Next.js for useSearchParams) ─────────────── */
export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchPageContent />
    </Suspense>
  );
}