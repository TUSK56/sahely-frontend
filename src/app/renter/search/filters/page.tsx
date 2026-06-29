"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import {
  Home, Heart, CalendarDays, Wrench, Wallet, HelpCircle, User, LogOut,
  Star, MapPin, SlidersHorizontal, Plus, Minus, ArrowLeft,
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

const AMENITIES = ["Pool", "Wifi", "Beach", "Smart Lock", "AC", "Sea View", "Parking", "BBQ", "Outdoor"];

/* ─────────────── Preview property cards ─────────────── */
const previewProperties = [
  {
    id: 1,
    title: "Azure Beach Villa",
    area: "Hacienda Bay",
    type: "Villa",
    beds: 3,
    rating: 4.8,
    reviews: 72,
    price: 4500,
    tags: ["Beachfront", "Pool", { label: "Pets OK", color: "green" }],
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    trending: true,
  },
  {
    id: 2,
    title: "Mediterranean Haven",
    area: "Marassi Shores",
    type: "Villa",
    beds: 5,
    rating: 4.9,
    reviews: 88,
    price: 7200,
    tags: ["Heated Pool", "Garden View", "Chef Service"],
    image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80",
    trending: false,
  },
  {
    id: 3,
    title: "Coral Reef Chalet",
    area: "Fouka Bay",
    type: "Chalet",
    beds: 2,
    rating: 4.6,
    reviews: 44,
    price: 3100,
    tags: ["Sea View", "Pets OK"],
    image: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80",
    trending: false,
  },
  {
    id: 4,
    title: "Sunset Penthouse",
    area: "Almaza Bay",
    type: "Penthouse",
    beds: 3,
    rating: 5.0,
    reviews: 61,
    price: 9800,
    tags: ["Jacuzzi", "Sea View"],
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&q=80",
    trending: false,
  },
];

export default function FiltersPage() {
  const router = useRouter();
  const [activeNav] = useState("Home");

  /* Filter state */
  const [bedrooms, setBedrooms] = useState("2");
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
    setAdults(0);
    setChildren(0);
    setMinPrice(1000);
    setMaxPrice(20000);
    setPartyAllowed(false);
    setPetsAllowed(false);
    setMixedGroups(false);
    setSelectedAmenities([]);
  };

  const fmt = (n: number) =>
    n >= 1000 ? `EGP ${(n / 1000).toFixed(0)}K` : `EGP ${n}`;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        .sidebar-link:hover { background: #F5F3EF !important; color: #1A1A1A !important; }
        .show-results-btn:hover { background: #243652 !important; }
        .bedroom-btn:hover { border-color: #1B2A41 !important; }
        .amenity-btn:hover { border-color: #1B2A41 !important; color: #1B2A41 !important; }
        .preview-card:hover { box-shadow: 0 6px 20px rgba(0,0,0,0.10) !important; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #E0D9CF; border-radius: 4px; }
      `}</style>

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
            <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", color: "#C5A572" }}>
              Sahely
            </span>
          </div>

          {/* Welcome card */}
          <div style={{ margin: "0 14px 18px", background: "#1B2A41", borderRadius: 16, padding: "18px 18px 16px" }}>
            <p style={{ color: "#C5A572", fontSize: 9, fontWeight: 800, marginBottom: 6, letterSpacing: "0.18em", textTransform: "uppercase" }}>TODAY</p>
            <p style={{ color: "white", fontSize: 16, fontWeight: 700, lineHeight: 1.35, marginBottom: 8 }}>
              Welcome back,<br />toka
            </p>
            <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 10.5, lineHeight: 1.6 }}>
              &ldquo;Experience coastal luxury, tailored to your lifestyle. Your seamless stay begins here.&rdquo;
            </p>
          </div>

          {/* Nav */}
          <nav style={{ flex: 1, padding: "0 12px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 2 }}>
            {navItems.map((item) => {
              const isActive = item.label === activeNav;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="sidebar-link"
                  style={{
                    display: "flex", alignItems: "center", gap: 12, padding: "10px 14px",
                    borderRadius: 12, textDecoration: "none",
                    fontWeight: isActive ? 700 : 500, fontSize: 13.5,
                    color: isActive ? "#1B2A41" : "#5E6470",
                    background: isActive ? "#C5A572" : "transparent",
                    transition: "all 0.15s",
                  }}
                >
                  <span style={{ color: isActive ? "#1B2A41" : "#5E6470", display: "flex" }}>{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Logout */}
          <div style={{ padding: "10px 12px 22px" }}>
            <button style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10,
              padding: "11px 16px", borderRadius: 12, background: "#1B2A41",
              color: "white", border: "none", cursor: "pointer", fontSize: 13.5, fontWeight: 600, fontFamily: "inherit",
            }}>
              <LogOut style={{ width: 18, height: 18 }} />
              Logout
            </button>
          </div>
        </aside>

        {/* ══════════════ MAIN ══════════════ */}
        <main style={{ marginLeft: 260, flex: 1, display: "flex", minHeight: "100vh" }}>

          {/* ── Left: Filter Form ── */}
          <div
            style={{
              width: 380,
              borderRight: "1px solid #F0EDE8",
              background: "white",
              display: "flex",
              flexDirection: "column",
              height: "100vh",
              position: "sticky",
              top: 0,
              overflowY: "auto",
            }}
          >
            {/* Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "20px 24px 16px",
                borderBottom: "1px solid #F0EDE8",
                position: "sticky",
                top: 0,
                background: "white",
                zIndex: 2,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <button
                  onClick={() => router.push("/renter/search")}
                  style={{
                    background: "none", border: "none", cursor: "pointer",
                    color: "#9CA3AF", display: "flex", padding: 0,
                  }}
                >
                  <ArrowLeft style={{ width: 18, height: 18 }} />
                </button>
                <span style={{ fontWeight: 700, fontSize: 17, color: "#1A1A1A" }}>Filters</span>
              </div>
              <button
                onClick={clearAll}
                style={{
                  background: "none", border: "none", cursor: "pointer",
                  fontSize: 12.5, fontWeight: 600, color: "#C5A572",
                  textDecoration: "underline", padding: 0, fontFamily: "inherit",
                }}
              >
                Clear All
              </button>
            </div>

            {/* Scrollable body */}
            <div style={{ flex: 1, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 28 }}>

              {/* BEDROOMS */}
              <section>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                  <span style={{ fontSize: 13, color: "#9CA3AF" }}>🛏</span>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: "#1A1A1A", letterSpacing: "0.08em", textTransform: "uppercase" }}>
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
                        width: 46,
                        height: 46,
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
                  <span style={{ fontSize: 13, color: "#9CA3AF" }}>👤</span>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: "#1A1A1A", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    Guests
                  </span>
                </div>
                {[
                  { label: "Adults", sub: "Aged 5+", val: adults, set: setAdults },
                  { label: "Children", sub: "", val: children, set: setChildren },
                ].map((g, i) => (
                  <div
                    key={g.label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingBottom: i === 0 ? 14 : 0,
                      marginBottom: i === 0 ? 14 : 0,
                      borderBottom: i === 0 ? "1px solid #F0EDE8" : "none",
                    }}
                  >
                    <div>
                      <p style={{ fontSize: 13.5, fontWeight: 600, color: "#1A1A1A", margin: 0 }}>{g.label}</p>
                      {g.sub && <p style={{ fontSize: 11, color: "#9CA3AF", margin: 0 }}>{g.sub}</p>}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <button
                        onClick={() => g.set(Math.max(0, g.val - 1))}
                        style={{
                          width: 32, height: 32, borderRadius: "50%",
                          border: "1.5px solid #E5E1DA", background: "white",
                          cursor: "pointer", display: "flex", alignItems: "center",
                          justifyContent: "center", color: "#374151",
                        }}
                      >
                        <Minus style={{ width: 14, height: 14 }} />
                      </button>
                      <span style={{ fontSize: 15, fontWeight: 700, color: "#1A1A1A", minWidth: 22, textAlign: "center" }}>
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
              <section>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 13, color: "#9CA3AF" }}>◎</span>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: "#1A1A1A", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                      Price Range
                    </span>
                  </div>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: "#C5A572" }}>
                    {fmt(minPrice)} — {fmt(maxPrice)}
                  </span>
                </div>
                <input
                  type="range" min={1000} max={20000} step={100} value={minPrice}
                  onChange={(e) => setMinPrice(Math.min(Number(e.target.value), maxPrice - 500))}
                  style={{ width: "100%", accentColor: "#1B2A41", marginBottom: 10, cursor: "pointer" }}
                />
                <input
                  type="range" min={1000} max={20000} step={100} value={maxPrice}
                  onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice + 500))}
                  style={{ width: "100%", accentColor: "#C5A572", cursor: "pointer" }}
                />
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
                  <div>
                    <p style={{ fontSize: 10, color: "#9CA3AF", margin: 0, textTransform: "uppercase", letterSpacing: "0.05em" }}>Min EGP</p>
                    <p style={{ fontSize: 13, fontWeight: 700, color: "#1A1A1A", margin: 0 }}>{minPrice.toLocaleString()}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontSize: 10, color: "#9CA3AF", margin: 0, textTransform: "uppercase", letterSpacing: "0.05em" }}>Max EGP</p>
                    <p style={{ fontSize: 13, fontWeight: 700, color: "#1A1A1A", margin: 0 }}>{maxPrice.toLocaleString()}</p>
                  </div>
                </div>
              </section>

              {/* HOUSE RULES */}
              <section>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                  <span style={{ fontSize: 13, color: "#9CA3AF" }}>📋</span>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: "#1A1A1A", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    House Rules
                  </span>
                </div>
                {[
                  { label: "Party allowed", val: partyAllowed, set: setPartyAllowed },
                  { label: "Pets allowed", val: petsAllowed, set: setPetsAllowed },
                  { label: "Mixed groups OK", val: mixedGroups, set: setMixedGroups },
                ].map((rule) => (
                  <div
                    key={rule.label}
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}
                  >
                    <span style={{ fontSize: 13.5, color: "#374151", fontWeight: 500 }}>{rule.label}</span>
                    <button
                      onClick={() => rule.set(!rule.val)}
                      style={{
                        width: 48, height: 26, borderRadius: 13, border: "none",
                        background: rule.val ? "#22C55E" : "#E5E7EB",
                        cursor: "pointer", position: "relative", transition: "background 0.2s", flexShrink: 0,
                      }}
                    >
                      <span
                        style={{
                          position: "absolute", top: 3,
                          left: rule.val ? 24 : 2,
                          width: 20, height: 20, borderRadius: "50%",
                          background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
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
                  <span style={{ fontSize: 13, color: "#9CA3AF" }}>✦</span>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: "#1A1A1A", letterSpacing: "0.08em", textTransform: "uppercase" }}>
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
                          padding: "7px 16px", borderRadius: 20,
                          border: "1.5px solid",
                          borderColor: active ? "#1B2A41" : "#E5E1DA",
                          background: active ? "#1B2A41" : "white",
                          color: active ? "white" : "#374151",
                          fontSize: 12.5, fontWeight: active ? 700 : 500,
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

            {/* Show Results sticky button */}
            <div
              style={{
                padding: "16px 24px 24px", borderTop: "1px solid #F0EDE8",
                position: "sticky", bottom: 0, background: "white",
              }}
            >
              <button
                onClick={() => router.push("/renter/search")}
                className="show-results-btn"
                style={{
                  width: "100%", padding: "14px", borderRadius: 12,
                  background: "#1B2A41", color: "white", border: "none",
                  cursor: "pointer", fontSize: 14, fontWeight: 700,
                  fontFamily: "inherit", transition: "background 0.15s",
                }}
              >
                Show 24 Results
              </button>
            </div>
          </div>

          {/* ── Right: Results Preview ── */}
          <div style={{ flex: 1, padding: "28px 28px 48px", overflowY: "auto" }}>

            {/* Header row */}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 22 }}>
              <div>
                <h1 style={{ fontSize: 22, fontWeight: 800, color: "#1A1A1A", margin: "0 0 4px" }}>
                  Coastal Getaways
                </h1>
                <p style={{ fontSize: 13, color: "#6B7280", margin: 0 }}>
                  16 Properties in Hacienda Bay
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 12.5, color: "#6B7280" }}>Sort by:</span>
                <button
                  style={{
                    display: "flex", alignItems: "center", gap: 5,
                    padding: "7px 14px", borderRadius: 20,
                    border: "1.5px solid #E5E1DA", background: "white",
                    fontSize: 12.5, fontWeight: 600, color: "#1A1A1A",
                    cursor: "pointer", fontFamily: "inherit",
                  }}
                >
                  Recommended
                  <span style={{ fontSize: 11, color: "#9CA3AF" }}>▾</span>
                </button>
              </div>
            </div>

            {/* Preview cards grid — 2 columns */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              {previewProperties.map((p) => (
                <div
                  key={p.id}
                  className="preview-card"
                  style={{
                    background: "white", borderRadius: 16, border: "1px solid #F0EDE8",
                    overflow: "hidden", boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
                    transition: "box-shadow 0.2s",
                  }}
                >
                  {/* Image */}
                  <div style={{ position: "relative", height: 180, overflow: "hidden" }}>
                    <img
                      src={p.image}
                      alt={p.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    {p.trending && (
                      <div
                        style={{
                          position: "absolute", top: 10, left: 10,
                          background: "#C5A572", color: "white",
                          fontSize: 9, fontWeight: 800, letterSpacing: "0.1em",
                          textTransform: "uppercase", padding: "3px 9px", borderRadius: 20,
                        }}
                      >
                        TRENDING
                      </div>
                    )}
                    <button
                      style={{
                        position: "absolute", top: 10, right: 10,
                        background: "transparent", border: "none", cursor: "pointer", padding: 0,
                        filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.4))",
                      }}
                    >
                      <Heart style={{ width: 20, height: 20, fill: "rgba(255,255,255,0.9)", color: "rgba(255,255,255,0.9)" }} />
                    </button>
                  </div>

                  {/* Body */}
                  <div style={{ padding: "13px 14px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                      <span style={{ fontWeight: 700, fontSize: 14, color: "#1A1A1A" }}>{p.title}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 3, flexShrink: 0 }}>
                        <Star style={{ width: 11, height: 11, fill: "#F5A623", color: "#F5A623" }} />
                        <span style={{ fontSize: 11.5, fontWeight: 700, color: "#1A1A1A" }}>{p.rating.toFixed(1)}</span>
                        <span style={{ fontSize: 11, color: "#9CA3AF" }}>({p.reviews})</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <MapPin style={{ width: 11, height: 11, color: "#9CA3AF", flexShrink: 0 }} />
                      <span style={{ fontSize: 11.5, color: "#6B7280" }}>{p.area}</span>
                    </div>
                    <span
                      style={{
                        display: "inline-flex", alignItems: "center",
                        fontSize: 11, fontWeight: 500, color: "#374151",
                        background: "#F3F2F0", borderRadius: 20, padding: "4px 11px",
                        alignSelf: "flex-start",
                      }}
                    >
                      {p.type} · {p.beds} beds
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                      {p.tags.map((tag, i) => {
                        const isObj = typeof tag === "object";
                        const label = isObj ? (tag as { label: string }).label : tag;
                        const isGreen = isObj;
                        return (
                          <span
                            key={i}
                            style={{
                              fontSize: 11, fontWeight: 500, borderRadius: 20, padding: "3px 10px",
                              background: isGreen ? "#EDFAF0" : "#F3F2F0",
                              color: isGreen ? "#2E7D32" : "#5E6470",
                            }}
                          >
                            {label}
                          </span>
                        );
                      })}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>
                      <div>
                        <span style={{ fontWeight: 800, fontSize: 14, color: "#1A1A1A" }}>EGP {p.price.toLocaleString()}</span>
                        <span style={{ fontSize: 11.5, color: "#9CA3AF" }}> / night</span>
                      </div>
                      <button
                        style={{
                          background: "none", border: "none", cursor: "pointer",
                          fontSize: 13, fontWeight: 700, color: "#1A1A1A",
                          textDecoration: "underline", textUnderlineOffset: 2,
                          padding: 0, fontFamily: "inherit",
                        }}
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
