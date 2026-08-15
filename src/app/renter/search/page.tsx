"use client";

import { useState, useEffect, useLayoutEffect, useRef, Suspense } from "react";
import { createPortal } from "react-dom";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import {
  Search, Star, MapPin, SlidersHorizontal, ChevronDown, SearchX, X, Plus, Minus,
  BedDouble, Users, CircleDollarSign, ClipboardList, Sparkles, Heart, Check,
  Bell, Settings,
} from "lucide-react";
import { useWishlistToggle } from "@/src/features/hooks/useWishlistToggle";
import WishlistPickerPopup from "@/src/components/shared/WishlistPickerPopup";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
import { searchProperties } from "@/src/app/renter/propertyService";
import { getPropertyImages, piastresToEgp } from "@/src/lib/utils";
import type { Property as BackendProperty } from "@/src/types/property";
import { useProfile } from "@/src/features/hooks/useProfile";
import { excludeCurrentOwnerProperties } from "@/src/lib/propertyOwnership";
import { useNotifications } from "@/src/features/hooks/useNotifications";
import { useOpenNotification } from "@/src/features/hooks/useOpenNotification";
import { NotificationsDropdown } from "@/src/components/shared/NotificationsDropdown";

/* ─────────────── Types ─────────────── */
interface Badge {
  label: string;
  variant: "default" | "green" | "pink";
}

interface Property {
  id: string | number;
  /** Real backend property ID (numeric). When present, this is used for
   * routing to /renter/property/[id] instead of the mock `id` above. Once
   * mock fallbacks are completely removed, `realId` can be dropped. */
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
  badges?: Badge[];
  compound?: string;
  area: string;
  distTo: string;
  type: string;
  guests: number;
  price: number;
  reviews: number;
}


/* ─────────────── Badge color map ─────────────── */
const badgeStyles: Record<string, React.CSSProperties> = {
  default: { background: "#F3F2F0", color: "#5E6470" },
  green:   { background: "#EDFAF0", color: "#2E7D32" },
  pink:    { background: "#FFF0F0", color: "#C0392B" },
};

import { useCurrency } from "@/src/features/context/CurrencyContext";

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

      {showPicker && (
        <WishlistPickerPopup
          propertyId={linkId}
          propertyTitle={property.title}
          onClose={closePicker}
        />
      )}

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

/* ─────────────── Amenity list ─────────────── */
const AMENITIES = ["Pool", "Wifi", "Beach", "Smart Lock", "AC", "Sea View", "Parking", "BBQ", "Outdoor"];

/* ─────────────── Filters Panel ───────────────
   FIX: this used to be `position: fixed; left: 260px` which assumed the
   Sidebar's width and completely ignored normal document flow. That, combined
   with a manual `marginLeft` on <main>, is what broke the layout (double
   offset / overlap depending on the Sidebar's real width).

   Now it's a normal flex sibling that animates its own width (0 -> 380),
   exactly like how the Sidebar + main behave in the Wishlist page. No more
   hardcoded "260" assumptions anywhere.
*/
function FiltersPanel({
  open,
  onClose,
  onApply,
}: {
  open: boolean;
  onClose: () => void;
  onApply: (filters: any) => void;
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
    /* Outer wrapper: normal flex child, animates width. This is the piece
       that replaces the old `position: fixed` hack. */
    <div
      style={{
        width: open ? 380 : 0,
        flexShrink: 0,
        overflow: "hidden",
        transition: "width 0.28s cubic-bezier(0.22,1,0.36,1)",
        background: "#FFFFFF",
        borderRight: open ? "1px solid #EDEBE6" : "none",
        height: "100vh",
        position: "sticky",
        top: 0,
        alignSelf: "flex-start",
      }}
    >
      {/* Inner wrapper: fixed 380px width so content doesn't squash while
          the outer wrapper's width animates */}
      <div
        style={{
          width: 380,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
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
                  pointerEvents: "none",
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
                  pointerEvents: "none",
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
            onClick={() => {
              onApply({
                bedrooms,
                adults,
                children,
                minPrice,
                maxPrice,
                partyAllowed,
                petsAllowed,
                mixedGroups,
                selectedAmenities,
              });
              onClose();
            }}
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
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
}

const filterTabs = ["Top rated", "Price", "Newest", "Beachfront"];

const SORT_OPTIONS = [
  { label: "Top Rated", value: "Top rated" },
  { label: "Price: Low to High", value: "Price" },
  { label: "Newest", value: "Newest" },
];

const DEFAULT_AVATAR_URL = "/images/profileInfo.jpg";
const APP_ROLES = ["renter", "broker", "owner"] as const;

/* ─────────────── Search page content (uses useSearchParams, must be wrapped in Suspense) ─────────────── */
function SearchPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const { basePath } = useRoleBasePath();
  const { profile, isLoading: isProfileLoading } = useProfile();
  const searchParams = useSearchParams();
  const locationParam = searchParams.get("location") ?? "";
  const guestsParam = searchParams.get("guests") ?? "";
  const datesParam = searchParams.get("dates") ?? "";
  const initialQuery = searchParams.get("q") ?? "";

  const currentRole = APP_ROLES.find((role) => pathname?.startsWith(`/${role}`)) || "renter";

  /* ── Notifications (matches Navbar behaviour) ── */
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

  const [activeFilter, setActiveFilter] = useState("Top rated");
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery.trim());
  const [filtersOpen, setFiltersOpen] = useState(false);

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

  const currentSortOption = SORT_OPTIONS.find((opt) => opt.value === activeFilter);
  const activeSortLabel = currentSortOption ? currentSortOption.label : "Top Rated";

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const [filters, setFilters] = useState<any>({
    bedrooms: "Any",
    adults: 0,
    children: 0,
    minPrice: 0,
    maxPrice: 20000,
    partyAllowed: undefined,
    petsAllowed: undefined,
    mixedGroups: undefined,
    selectedAmenities: [],
  });

  const handleApplyFilters = (newFilters: any) => {
    setFilters(newFilters);
  };


  // Map backend property to local property structure.
  // The real API returns a flat shape (propertyType, nightlyRate/price_per_night_egp,
  // bedrooms, averageRating, totalReviews, city/governorate, no images/highlights/
  // location object) rather than the fully-normalized `Property` shape used
  // elsewhere in the app, so every field below falls back through the actual
  // backend field names before defaulting.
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
    const address = p.location?.address ?? (raw.address as string) ?? "";
    const compound = p.compound ?? (raw.compound as string) ?? "";

    return {
      id: p.id,
      realId: p.id,
      title: p.title,
      location: address || area,
      compound,
      area,
      distTo: address ? `${address.slice(0, 15)}...` : "Near Beach",
      type: propertyType,
      beds: bedsCount,
      guests: guests,
      badges: p.amenities?.slice(0, 3).map(a => ({
        label: a.label,
        variant: "default" as const
      })) ?? [],
      price: price,
      rating: rating,
      reviews: reviews,
      image: getPropertyImages(raw)[0] ?? "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
      guestFavourite: rating >= 4.8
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

      // Param names must match the backend's `/search/properties` endpoint
      // exactly (see its Swagger doc) — camelCase `minPrice`/`maxPrice`, and
      // `keyword` for free-text search. The old `/properties` list endpoint
      // this used to call has no text-search support at all, and snake_case
      // param names (`q`, `min_price`, `party_allowed`, ...) are silently
      // ignored by this endpoint rather than erroring, which is what made
      // search look like it was "connected" while actually filtering nothing.
      const params: Record<string, string | number | boolean> = {
        page: pageNum,
        limit: 8,
      };

      // Free-text keyword search is filtered client-side because GET /properties
      // ignores the keyword query param.
      if (locationParam) params.compound = locationParam;
      if (guestsParam) params.guests = guestsParam;

      // Map filter states
      if (filters.bedrooms && filters.bedrooms !== "Any") {
        params.bedrooms = filters.bedrooms.replace("+", "");
      }
      if (filters.adults) {
        params.guests = Number(filters.adults) + (Number(filters.children) || 0);
      }
      if (filters.minPrice) {
        params.minPrice = filters.minPrice;
      }
      if (filters.maxPrice && filters.maxPrice < 20000) {
        params.maxPrice = filters.maxPrice;
      }
      if (filters.selectedAmenities && filters.selectedAmenities.length > 0) {
        params.amenities = filters.selectedAmenities.join(",");
      }
      // Note: partyAllowed/petsAllowed/mixedGroups have no corresponding
      // filter on the search API (not in its documented parameter list), so
      // they aren't sent — there is currently no backend support for them.

      if (activeFilter === "Top rated") {
        params.sort = "rating_desc";
      } else if (activeFilter === "Price") {
        params.sort = "price_asc";
      } else if (activeFilter === "Newest") {
        params.sort = "newest";
      } else if (activeFilter === "Beachfront") {
        params.type = "chalet";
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

      const visibleList = excludeCurrentOwnerProperties(fetchedList, profile?.id);
      const mapped = visibleList.map(mapBackendPropertyToLocal);

      if (isLoadMore) {
        setProperties(prev => [...prev, ...mapped]);
      } else {
        setProperties(mapped);
      }

      setHasMore((isLoadMore ? properties.length : 0) + mapped.length < totalCount && mapped.length > 0);
    } catch (err) {
      console.error("Failed to load search properties:", err);
      setError("Failed to fetch properties. Please try again.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  /* ── Keep the input in sync if the URL's ?q= changes ── */
  useEffect(() => {
    setSearchQuery(searchParams.get("q") ?? "");
  }, [searchParams]);

  /* ── Debounce the live-typed query so we don't recalculate/filter on every keystroke ── */
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (isProfileLoading) return;
    setPage(1);
    fetchPropertiesData(1, false);
  }, [isProfileLoading, profile?.id, activeFilter, locationParam, guestsParam, filters]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPropertiesData(nextPage, true);
  };

  const filteredProperties = properties.filter((p) => {
    if (!debouncedQuery) return true;
    const query = debouncedQuery.toLowerCase();
    const titleMatch = p.title?.toLowerCase().includes(query);
    const locationMatch = p.location?.toLowerCase().includes(query);
    const areaMatch = p.area?.toLowerCase().includes(query);
    const typeMatch = p.type?.toLowerCase().includes(query);
    const compoundMatch = p.compound?.toLowerCase().includes(query);
    return Boolean(titleMatch || locationMatch || areaMatch || typeMatch || compoundMatch);
  });

  const clearFilters = () => {
    router.push(`${basePath}/search/filters`);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        .search-page, .search-page *, .search-page *::before, .search-page *::after {
          box-sizing: border-box;
        }

        .search-page {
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
        className="search-page"
        style={{
          minHeight: "100vh",
          display: "flex",
          background: "#FAFAF8",
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        {/* ══════════════ FILTERS (flex sibling, animates its own width — no more fixed/left hacks) ══════════════ */}
        <FiltersPanel
          open={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          onApply={handleApplyFilters}
        />

        {/* ══════════════ MAIN (plain flex:1, no manual marginLeft anymore) ══════════════ */}
        <main
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
            background: "#F4EBE1",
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
              {/* Clear button when searchQuery present, else sliders icon */}
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setDebouncedQuery("");
                  }}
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
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 4,
                  }}
                  title="Clear search text"
                >
                  <X style={{ width: 14, height: 14 }} />
                </button>
              ) : (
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
              )}
            </div>

            {/* User info — real profile / notifications / settings (matches Navbar) */}
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
              {/* Notifications bell */}
              <div ref={notifRef} className="relative">
                <button
                  onClick={() => setIsNotifOpen((open) => !open)}
                  className="relative w-8 h-8 flex items-center justify-center cursor-pointer transition-colors duration-200 pr-2.5 text-gray-400 hover:text-gray-600"
                  aria-label="Notifications"
                >
                  <Bell className="w-6 h-6 transition-colors duration-200 hover:text-gray-600 text-gray-400" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 right-0.5 flex items-center justify-center min-w-[16px] h-5 w-5 rounded-full bg-[#D6392E] border border-white text-[10px] text-white shadow-sm">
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
                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 border-r border-gray-300 pr-2.5 cursor-pointer transition-colors duration-200"
              >
                <Settings className="w-6 h-6" />
              </button>

              {/* Name + account label */}
              <div style={{ textAlign: "right" }}>
                <p className="text-sm font-semibold text-[#1A1A1A] leading-tight">
                  {isProfileLoading ? "…" : displayName}
                </p>
                <p className="text-[11px] text-[#5E6470]">Personal account</p>
              </div>

              {/* Avatar */}
              <div
                className="w-10 h-10 rounded-full cursor-pointer shadow-xl overflow-hidden bg-gray-200 shrink-0"
                onClick={() => router.push(`/${currentRole}/profile`)}
              >
                <img
                  src={profile?.avatarUrl || DEFAULT_AVATAR_URL}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_AVATAR_URL;
                  }}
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
                <div ref={sortContainerRef} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{ fontSize: 12.5, color: "#6B7280" }}>Sort by:</span>
                  <button
                    onClick={() => setSortOpen((o) => !o)}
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
                    {activeSortLabel}
                    <ChevronDown style={{ width: 14, height: 14, color: "#9CA3AF", transform: sortOpen ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
                  </button>
                </div>
              </div>
            )}

            {/* ── Empty state ── */}
            {loading ? (
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 340 }}>
                <span style={{ fontSize: 14, color: "#5E6470", fontWeight: 600 }}>Loading properties...</span>
              </div>
            ) : error ? (
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: 340, color: "#DC2626" }}>
                <p style={{ fontSize: 14, fontWeight: 600 }}>{error}</p>
                <button onClick={() => fetchPropertiesData(1, false)} style={{ marginTop: 12, background: "#1B2A41", color: "white", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer" }}>Retry</button>
              </div>
            ) : filteredProperties.length === 0 ? (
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
              <>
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
            const isSelected = activeFilter === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => {
                  setActiveFilter(opt.value);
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


export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchPageContent />
    </Suspense>
  );
}