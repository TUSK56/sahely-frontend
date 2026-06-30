"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import {
  Heart, CalendarDays, Wrench, Wallet, HelpCircle, User, LogOut,
  Star, MapPin, Search, Settings, ChevronDown, Plus, Minus, Home, BedDouble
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

const AMENITIES = ["Pool", "WiFi", "Beach", "Smart Lock", "AC", "Sea View", "Parking", "BBQ", "Garden"];

/* ─────────────── Preview property cards ─────────────── */
const previewProperties = [
  {
    id: 1,
    title: "Azure Beach Villa",
    view: "Sea view",
    type: "Villa",
    beds: 2,
    rating: 4.8,
    price: 4500,
    tags: ["Beachfront", "Pool", { label: "+ Pets OK", color: "green" }],
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    trending: true,
  },
  {
    id: 2,
    title: "Mediterranean Haven",
    view: "Full sea",
    type: "Villa",
    beds: 5,
    rating: 4.9,
    price: 7200,
    tags: ["Heated Pool", "Smart Home", "Chef Service"],
    image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80",
    trending: false,
  },
  {
    id: 3,
    title: "Lagoon Retreat",
    view: "Lagoon view",
    type: "Villa",
    beds: 3,
    rating: 4.9,
    price: 6200,
    tags: ["Pool", { label: "+ Pets OK", color: "green" }],
    image: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80",
    trending: false,
  },
  {
    id: 4,
    title: "Silver Sands Penthouse",
    view: "Panoramic sea",
    type: "Penthouse",
    beds: 3,
    rating: 5.0,
    price: 9800,
    tags: ["Sea View", "Jacuzzi"],
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&q=80",
    trending: true,
  },
  {
    id: 5,
    title: "Coral Cove Chalet",
    view: "Garden view",
    type: "Chalet",
    beds: 2,
    rating: 4.7,
    price: 4100,
    tags: ["Garden View", { label: "+ Pets OK", color: "green" }],
    image: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80",
    trending: false,
  },
  {
    id: 6,
    title: "The White House",
    view: "Full beach view",
    type: "Villa",
    beds: 6,
    rating: 4.8,
    price: 15200,
    tags: ["Infinity Pool"],
    image: "https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=800&q=80",
    trending: false,
  },
];

export default function FiltersPage() {
  const [activeNav] = useState("Home");

  /* Filter state */
  const [bedrooms, setBedrooms] = useState("1");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(1);
  const [minPrice, setMinPrice] = useState(2000);
  const [maxPrice, setMaxPrice] = useState(8000);
  const [partyAllowed, setPartyAllowed] = useState(false);
  const [petsAllowed, setPetsAllowed] = useState(true);
  const [mixedGroups, setMixedGroups] = useState(true);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(["Pool", "WiFi", "Beach"]);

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
    n >= 1000 ? `${(n / 1000).toFixed(0)}k` : `${n}`;
    
  const minPct = ((minPrice - 1000) / (20000 - 1000)) * 100;
  const maxPct = ((maxPrice - 1000) / (20000 - 1000)) * 100;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Inter', 'Segoe UI', system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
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
        style={{
          minHeight: "100vh",
          display: "flex",
          background: "#FAFAF8",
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
            boxShadow: "1px 0 10px rgba(0,0,0,0.02)",
          }}
        >
          {/* Logo */}
          <div style={{ padding: "26px 28px 24px", display: "flex", alignItems: "center", gap: 10 }}>
            <Image src={sahelyLogo} alt="Sahely" width={32} height={32} style={{ objectFit: "contain" }} />
            <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: "0.22em", textTransform: "uppercase", color: "#C5A572" }}>
              Sahely
            </span>
          </div>

          {/* Welcome card */}
          <div style={{ margin: "0 18px 24px", background: "#1B2A41", borderRadius: 16, padding: "20px 20px 18px" }}>
            <p style={{ color: "#C5A572", fontSize: 9, fontWeight: 800, marginBottom: 6, letterSpacing: "0.18em", textTransform: "uppercase" }}>TODAY</p>
            <p style={{ color: "white", fontSize: 16, fontWeight: 700, lineHeight: 1.35, marginBottom: 8 }}>
              Welcome back,<br />toka
            </p>
            <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 10.5, lineHeight: 1.6 }}>
              &ldquo;Experience coastal luxury, tailored to your lifestyle. Your seamless stay begins here.&rdquo;
            </p>
          </div>

          {/* Nav */}
          <nav style={{ flex: 1, padding: "0 18px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
            {navItems.map((item) => {
              const isActive = item.label === activeNav;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="sidebar-link"
                  style={{
                    display: "flex", alignItems: "center", gap: 14, padding: "12px 16px",
                    borderRadius: 12, textDecoration: "none",
                    fontWeight: isActive ? 700 : 600, fontSize: 13.5,
                    color: isActive ? "#1A1A1A" : "#6B7280",
                    background: "transparent",
                    transition: "all 0.15s",
                  }}
                >
                  <span style={{ color: isActive ? "#1A1A1A" : "#9CA3AF", display: "flex" }}>{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Logout */}
          <div style={{ padding: "16px 18px 24px" }}>
            <button style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10,
              padding: "12px 18px", borderRadius: 12, background: "#1B2A41",
              color: "white", border: "none", cursor: "pointer", fontSize: 13.5, fontWeight: 600, fontFamily: "inherit",
            }}>
              <LogOut style={{ width: 18, height: 18 }} />
              Logout
            </button>
          </div>
        </aside>

        {/* ══════════════ MAIN ══════════════ */}
        <main style={{ marginLeft: 260, flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh", padding: "24px 32px", background: "#F4EBE1" }}>
          
          {/* ── TOP BAR ── */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
            {/* Search */}
            <div style={{ width: 440, position: "relative" }}>
               <Search style={{ position: "absolute", left: 18, top: "50%", transform: "translateY(-50%)", width: 16, height: 16, color: "#9CA3AF", pointerEvents: "none" }} />
               <input
                 type="text"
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
                    16 Properties in Hacienda Bay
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

              {/* Grid - 3 columns */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
                {previewProperties.map((p) => (
                  <div
                    key={p.id}
                    className="preview-card"
                    style={{
                      background: "white", borderRadius: 20, border: "1px solid #F0EDE8",
                      overflow: "hidden", transition: "box-shadow 0.2s, transform 0.2s",
                    }}
                  >
                    {/* Image */}
                    <div style={{ position: "relative", height: 160, overflow: "hidden", padding: 10 }}>
                      <img
                        src={p.image}
                        alt={p.title}
                        style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 14 }}
                      />
                      {p.trending && (
                        <div
                          style={{
                            position: "absolute", top: 18, left: 18,
                            background: "#F43F5E", color: "white",
                            fontSize: 8.5, fontWeight: 800, letterSpacing: "0.1em",
                            textTransform: "uppercase", padding: "4px 8px", borderRadius: 20,
                          }}
                        >
                          TRENDING
                        </div>
                      )}
                      <button
                        style={{
                          position: "absolute", top: 18, right: 18,
                          background: "white", border: "none", cursor: "pointer",
                          width: 26, height: 26, borderRadius: "50%",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          boxShadow: "0 2px 6px rgba(0,0,0,0.1)", padding: 0
                        }}
                      >
                        <Heart style={{ width: 13, height: 13, color: "#9CA3AF" }} />
                      </button>
                    </div>

                    {/* Body */}
                    <div style={{ padding: "12px 16px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
                      
                      {/* Title & Price row */}
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                        <span style={{ fontWeight: 800, fontSize: 13.5, color: "#1A1A1A", flex: 1, paddingRight: 8, lineHeight: 1.3 }}>{p.title}</span>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <span style={{ fontWeight: 800, fontSize: 13.5, color: "#1A1A1A", display: "block" }}>EGP {p.price.toLocaleString()}</span>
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

                      {/* Tags row */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                        {p.tags.map((tag, i) => {
                          const isObj = typeof tag === "object";
                          const label = isObj ? (tag as { label: string }).label : tag;
                          const isGreen = isObj;
                          return (
                            <span
                              key={i}
                              style={{
                                fontSize: 10.5, fontWeight: 600, borderRadius: 6, padding: "4px 8px",
                                background: isGreen ? "#F0FDF4" : "#F5F3EF",
                                color: isGreen ? "#22C55E" : "#6B7280",
                              }}
                            >
                              {label}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </main>
      </div>
    </>
  );
}