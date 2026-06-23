"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Home,
  Heart,
  CalendarDays,
  Briefcase,
  Wallet,
  HeadphonesIcon,
  User,
  Search,
  Bell,
  MapPin,
  Bed,
  Bath,
  Waves,
  Mountain,
  ChevronRight,
  LogOut,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";


import { colors, fonts, radius, shadows } from "@/src/lib/tokens";

type NavItem = { label: string; icon: React.ReactNode; href: string };
type Property = {
  id: number;
  name: string;
  location: string;
  area: string;
  price: number;
  beds: number;
  baths: number;
  amenity: string;
  amenityIcon: React.ReactNode;
  badge?: "VERIFIED" | "PREMIUM";
  badgeColor?: string;
  image: string;
  tag: string;
};

function SahelyLogo({ className = "", color = colors.primary }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 48 40" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="38" cy="6" r="4" fill={colors.accent} />
      <path d="M2 20 L16 4 L30 20" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M2 30 C7 26, 12 34, 17 30 C22 26, 27 34, 32 30 C37 26, 42 34, 46 30" stroke={color} strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", icon: <Home className="w-4 h-4" />, href: "/" },
  { label: "Wishlist", icon: <Heart className="w-4 h-4" />, href: "/renter/wishlist" },
  { label: "My Bookings", icon: <CalendarDays className="w-4 h-4" />, href: "/renter/booking" },
  { label: "Services", icon: <Briefcase className="w-4 h-4" />, href: "/renter/services" },
  { label: "Wallet", icon: <Wallet className="w-4 h-4" />, href: "/renter/wallet" },
  { label: "Support", icon: <HeadphonesIcon className="w-4 h-4" />, href: "/renter/support" },
  { label: "Profile", icon: <User className="w-4 h-4" />, href: "/renter/profile" },
];

const PROPERTIES: Property[] = [
  {
    id: 1,
    name: "Cyan Villa",
    location: "Marassi, Sidi Abdel Rahman",
    area: "NORTH COAST",
    price: 15500,
    beds: 4,
    baths: 2,
    amenity: "Pool",
    amenityIcon: <Waves className="w-3 h-3" />,
    badge: "VERIFIED",
    badgeColor: colors.success,
    image: "/images/villa2.jpg",
    tag: "NORTH COAST",
  },
  {
    id: 2,
    name: "Fouka Haven",
    location: "Fouka Bay, Ras ElHekma",
    area: "NORTH COAST",
    price: 12200,
    beds: 3,
    baths: 2,
    amenity: "Seaview",
    amenityIcon: <Waves className="w-3 h-3" />,
    badge: "VERIFIED",
    badgeColor: colors.success,
    image: "/images/villa3.jpg",
    tag: "NORTH COAST",
  },
  {
    id: 3,
    name: "The Hacienda Palace",
    location: "HaciendaBay, SidKrier",
    area: "NORTH COAST",
    price: 28000,
    beds: 6,
    baths: 4,
    amenity: "Terrace",
    amenityIcon: <Mountain className="w-3 h-3" />,
    badge: "PREMIUM",
    badgeColor: colors.accent,
    image: "/images/villa4.jpg",
    tag: "NORTH COAST",
  },
];

function PropertyCard({ property, wishlist, onWishlist }: { property: Property; wishlist: number[]; onWishlist: (id: number) => void }) {
  const isWished = wishlist.includes(property.id);
  return (
    <div
      className="overflow-hidden bg-white"
      style={{
        borderRadius: radius.lg,
        border: `1px solid ${colors.border.light}`,
        boxShadow: shadows.card,
        backgroundColor: colors.surface,
      }}
    >
      <div className="relative h-40">
        <Image src={property.image} alt={property.name} fill className="object-cover" />
        {/* Badge */}
        {property.badge && (
          <div
            className="absolute top-3 left-3 px-2 py-0.5 text-[9px] font-bold tracking-wider"
            style={{
              borderRadius: radius.sm,
              backgroundColor: property.badgeColor,
              color: colors.text.inverse,
            }}
          >
            {property.badge}
          </div>
        )}
       
       
        <div
          className="absolute top-3 right-10 px-2 py-0.5 text-[9px] font-semibold tracking-wider"
          style={{
            borderRadius: radius.sm,
            backgroundColor: colors.overlay.medium,
            color: colors.text.inverse,
          }}
        >
          {property.tag}
        </div>
        
        <button
          onClick={() => onWishlist(property.id)}
          className="absolute top-2.5 right-2.5 w-7 h-7 flex items-center justify-center transition-all"
          style={{ borderRadius: radius.full, backgroundColor: "rgba(255,255,255,0.9)" }}
        >
          <Heart
            className="w-3.5 h-3.5"
            fill={isWished ? colors.error : "none"}
            stroke={isWished ? colors.error : colors.text.secondary}
          />
        </button>
      </div>

      <div className="p-3.5">
        <div className="flex items-start justify-between mb-1">
          <h3 className="text-[14px] font-semibold" style={{ color: colors.text.primary, fontFamily: fonts.serif }}>
            {property.name}
          </h3>
          <div className="text-right">
            <p className="text-[13px] font-bold" style={{ color: colors.accent }}>
              EGP {property.price.toLocaleString()}
            </p>
            <p className="text-[9px]" style={{ color: colors.text.muted }}>per night</p>
          </div>
        </div>
        <div className="flex items-center gap-1 mb-3">
          <MapPin className="w-3 h-3" style={{ color: colors.text.muted }} />
          <p className="text-[11px]" style={{ color: colors.text.muted }}>{property.location}</p>
        </div>
        <div className="flex items-center gap-3 pt-2.5" style={{ borderTop: `1px solid ${colors.border.light}` }}>
          <div className="flex items-center gap-1">
            <Bed className="w-3 h-3" style={{ color: colors.text.secondary }} />
            <span className="text-[11px]" style={{ color: colors.text.secondary }}>{property.beds} Beds</span>
          </div>
          <div className="flex items-center gap-1">
            <Bath className="w-3 h-3" style={{ color: colors.text.secondary }} />
            <span className="text-[11px]" style={{ color: colors.text.secondary }}>{property.baths} Baths</span>
          </div>
          <div className="flex items-center gap-1" style={{ color: colors.text.secondary }}>
            {property.amenityIcon}
            <span className="text-[11px]" style={{ color: colors.text.secondary }}>{property.amenity}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [activeNav, setActiveNav] = useState("Home");
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [location, setLocation] = useState("");
  const [dates, setDates] = useState("");
  const [guests, setGuests] = useState("");
  const router = useRouter();


  const toggleWishlist = (id: number) =>
    setWishlist((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: colors.background }}>

      <aside
        className="hidden lg:flex flex-col w-56 flex-shrink-0 h-screen"
        style={{ backgroundColor: colors.surface, borderRight: `1px solid ${colors.border.light}` }}
      >
      
        <div
          className="flex items-center gap-2.5 px-5 py-5"
          style={{ borderBottom: `1px solid ${colors.border.light}` }}
        >
          <SahelyLogo className="w-7 h-6" />
          <span className="text-base font-semibold" style={{ color: colors.primary, fontFamily: fonts.serif }}>
            Sahely
          </span>
        </div>

       
        <div
          className="mx-3 mt-4 mb-2 p-3.5"
          style={{ backgroundColor: colors.primary, borderRadius: radius.lg }}
        >
          <p className="text-[9px] uppercase tracking-widest mb-1" style={{ color: colors.accent }}>Today</p>
          <p className="text-[13px] font-semibold mb-1.5" style={{ color: colors.text.inverse, fontFamily: fonts.serif }}>
            Welcome back, Toka
          </p>
          <p className="text-[10px] leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>
            Experience coastal luxury, tailored to your lifestyle. Your seamless stay begins here.
          </p>
        </div>

       
        <nav className="flex-1 px-3 py-2 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = activeNav === item.label;
            return (
              <button
                key={item.label}
                onClick={() => {setActiveNav(item.label)
                          router.push(item.href);

                }}


                className="w-full flex items-center gap-3 px-3 py-2.5 mb-0.5 text-left transition-all cursor-pointer "
                style={{
                  borderRadius: radius.lg,
                  backgroundColor: active ? colors.accentTint.light : "transparent",
                  color: active ? colors.accent : colors.text.secondary,
                }}
              >
                {item.icon}
                <span className="text-[13px] font-medium">{item.label}</span>
                {active && (
                  <div
                    className="ml-auto w-1 h-4"
                    style={{ borderRadius: radius.full, backgroundColor: colors.accent }}
                  />
                )}
              </button>
            );
          })}
        </nav>

       
        <div className="px-3 pb-5" style={{ borderTop: `1px solid ${colors.border.light}` }}>
          <button
            className="w-full flex items-center gap-3 px-3 py-2.5 mt-3 transition-all hover:opacity-80"
            style={{ borderRadius: radius.lg, backgroundColor: "rgba(239,68,68,0.08)", color: colors.error }}
          >
            <LogOut className="w-4 h-4" />
            <span className="text-[13px] font-medium">Logout</span>
          </button>
        </div>
      </aside>

      
      <div className="flex-1 flex flex-col overflow-hidden">

       
        <header
          className="flex items-center gap-4 px-4 sm:px-6 py-3.5 flex-shrink-0"
          style={{ backgroundColor: colors.surface, borderBottom: `1px solid ${colors.border.default}` }}
        >
          <div
            className="flex-1 flex items-center gap-2.5 px-4 py-2.5"
            style={{
              borderRadius: radius.lg,
              backgroundColor: colors.background,
              border: `1px solid ${colors.border.default}`,
            }}
          >
            <Search className="w-4 h-4 flex-shrink-0" style={{ color: colors.text.muted }} />
            <input
              type="text"
              placeholder="Search destinations, resorts, or villas"
              className="flex-1 bg-transparent outline-none text-[13px]"
              style={{ color: colors.text.primary }}
            />
          </div>
          <button
            className="relative w-9 h-9 flex items-center justify-center transition-all hover:opacity-80"
            style={{ borderRadius: radius.full, backgroundColor: colors.background }}
          >
            <Bell className="w-4 h-4" style={{ color: colors.text.secondary }} />
            <span
              className="absolute top-1.5 right-1.5 w-2 h-2"
              style={{ borderRadius: radius.full, backgroundColor: colors.accent }}
            />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="text-right hidden sm:block">
              <p className="text-[12px] font-semibold" style={{ color: colors.text.primary }}>Tokayosser</p>
              <p className="text-[10px]" style={{ color: colors.text.muted }}>Premium Guest</p>
            </div>
            <div
              className="w-9 h-9 overflow-hidden flex-shrink-0 flex items-center justify-center"
              style={{ borderRadius: radius.full, backgroundColor: colors.accent }}
            >
              <span className="text-[13px] font-bold" style={{ color: colors.primary }}>T</span>
            </div>
          </div>
        </header>

       
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 pb-24 lg:pb-6">

        
          <div className="relative overflow-hidden mb-7" style={{ borderRadius: radius.xl, minHeight: "220px" }}>
            <Image src="/images/villa1.jpg" alt="Find Your Coast" fill className="object-cover" />
            <div
              className="absolute inset-0"
              style={{ background: `linear-gradient(to bottom, ${colors.overlay.light} 0%, ${colors.overlay.medium} 100%)` }}
            />
            <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 sm:px-6 pt-8 sm:pt-10 pb-6">
              <h1 className="text-[24px] sm:text-[32px] md:text-[40px] font-bold mb-2" style={{ color: colors.text.inverse, fontFamily: fonts.serif }}>
                Find Your Coast
              </h1>
              <p className="text-[12px] sm:text-[13px] mb-5 sm:mb-7 max-w-md" style={{ color: "rgba(255,255,255,0.75)" }}>
                Experience the Mediterranean like never before. Exclusive villas, curated stays, and seamless luxury.
              </p>

             
              <div
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-0 overflow-hidden w-full max-w-2xl min-w-0"
                style={{ borderRadius: radius.xl, backgroundColor: colors.surface, boxShadow: shadows.modal }}
              >
               
                <div
                  className="flex items-center gap-2 px-4 py-3 flex-1 border-b sm:border-b-0 sm:border-r"
                  style={{ borderColor: colors.border.default }}
                >
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: colors.text.muted }}>
                      Location
                    </p>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3 h-3" style={{ color: colors.accent }} />
                      <input
                        type="text"
                        placeholder="Where to?"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="text-[12px] bg-transparent outline-none w-full"
                        style={{ color: colors.text.primary }}
                      />
                    </div>
                  </div>
                </div>
               
                <div
                  className="flex items-center gap-2 px-4 py-3 flex-1 border-b sm:border-b-0 sm:border-r"
                  style={{ borderColor: colors.border.default }}
                >
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: colors.text.muted }}>
                      Dates
                    </p>
                    <div className="flex items-center gap-1.5">
                      <CalendarDays className="w-3 h-3" style={{ color: colors.accent }} />
                      <input
                        type="text"
                        placeholder="Add dates"
                        value={dates}
                        onChange={(e) => setDates(e.target.value)}
                        className="text-[12px] bg-transparent outline-none w-full"
                        style={{ color: colors.text.primary }}
                      />
                    </div>
                  </div>
                </div>
              
                <div className="flex items-center gap-2 px-4 py-3 flex-1">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: colors.text.muted }}>
                      Guests
                    </p>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3 h-3" style={{ color: colors.accent }} />
                      <input
                        type="text"
                        placeholder="Add guests"
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                        className="text-[12px] bg-transparent outline-none w-full"
                        style={{ color: colors.text.primary }}
                      />
                    </div>
                  </div>
                </div>
               
                <button
                  className="flex items-center gap-2 px-5 py-3 font-bold text-[12px] uppercase transition-all hover:brightness-105 active:scale-[0.98] m-1.5 flex-shrink-0"
                  style={{
                    borderRadius: radius.lg,
                    backgroundColor: colors.primary,
                    color: colors.text.inverse,
                    letterSpacing: "0.1em",
                    boxShadow: shadows.button,
                  }}
                >
                  <Search className="w-3.5 h-3.5" />
                  Search
                </button>
              </div>
            </div>
          </div>

         
          <div className="mb-6">
            <div className="flex items-baseline justify-between mb-4">
              <div>
                <h2 className="text-[20px] font-semibold" style={{ color: colors.text.primary, fontFamily: fonts.serif }}>
                  Luxury Rentals
                </h2>
                <p className="text-[12px] mt-0.5" style={{ color: colors.text.muted }}>
                  248 Premium properties available in Marassi, Hacienda, and Fouka Bay.
                </p>
              </div>
              <button
                className="text-[12px] font-semibold flex items-center gap-1 hover:opacity-70 transition-opacity"
                style={{ color: colors.accent }}
              >
                View all <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

           
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-5">
              {PROPERTIES.map((p) => (
                <PropertyCard key={p.id} property={p} wishlist={wishlist} onWishlist={toggleWishlist} />
              ))}
            </div>

            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              
              <div className="relative overflow-hidden" style={{ borderRadius: radius.xl, minHeight: "180px" }}>
                <Image src="/images/villa5.jpg" alt="Marassi Marina Residences" fill className="object-cover" />
                <div
                  className="absolute inset-0"
                  style={{ background: `linear-gradient(to right, ${colors.overlay.dark} 50%, ${colors.overlay.light} 100%)` }}
                />
                <div className="relative z-10 p-5 flex flex-col justify-between h-full">
                  <div>
                    <p className="text-[9px] font-bold tracking-widest uppercase mb-2" style={{ color: colors.accent }}>
                      Exclusive Partnership
                    </p>
                    <h3 className="text-[18px] font-bold mb-2" style={{ color: colors.text.inverse, fontFamily: fonts.serif }}>
                      Marassi Marina Residences
                    </h3>
                    <p className="text-[12px] leading-relaxed mb-4" style={{ color: "rgba(255,255,255,0.65)" }}>
                      Access the most prestigious yachts and penthouse suites with our concierge-level property management services.
                    </p>
                  </div>
                  <button
                    className="self-start px-4 py-2 font-bold text-[11px] uppercase transition-all hover:brightness-105 active:scale-[0.98]"
                    style={{
                      borderRadius: radius.lg,
                      backgroundColor: colors.accent,
                      color: colors.primary,
                      letterSpacing: "0.1em",
                    }}
                  >
                    Explore Luxury Collection
                  </button>
                </div>
              </div>

             
              <div
                className="overflow-hidden"
                style={{
                  borderRadius: radius.xl,
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border.light}`,
                  boxShadow: shadows.card,
                }}
              >
                <div className="relative h-28">
                  <Image src="/images/villa6.jpg" alt="The Shell Villa" fill className="object-cover" />
                  <div
                    className="absolute top-3 left-3 px-2 py-0.5 text-[9px] font-bold tracking-wider"
                    style={{ borderRadius: radius.sm, backgroundColor: colors.success, color: colors.text.inverse }}
                  >
                    VERIFIED
                  </div>
                  <div
                    className="absolute top-3 right-3 px-2 py-0.5 text-[9px] font-semibold"
                    style={{ borderRadius: radius.sm, backgroundColor: colors.overlay.medium, color: colors.text.inverse }}
                  >
                    BAY DISTRICT 4
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-[14px] font-semibold mb-0.5" style={{ color: colors.text.primary, fontFamily: fonts.serif }}>
                        The Shell Villa
                      </h3>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" style={{ color: colors.text.muted }} />
                        <p className="text-[11px]" style={{ color: colors.text.muted }}>Almaza Bay</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[13px] font-bold" style={{ color: colors.accent }}>EGP 19,800</p>
                      <p className="text-[9px]" style={{ color: colors.text.muted }}>/ night</p>
                    </div>
                  </div>
                  <button
                    className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 font-bold text-[11px] uppercase transition-all hover:brightness-105"
                    style={{
                      borderRadius: radius.lg,
                      backgroundColor: colors.accent,
                      color: colors.primary,
                      letterSpacing: "0.1em",
                      boxShadow: shadows.button,
                    }}
                  >
                    View Details <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

            </div>
          </div>
        </main>
      </div>

      
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 flex lg:hidden items-center justify-around px-2 py-2"
        style={{
          backgroundColor: colors.surface,
          borderTop: `1px solid ${colors.border.default}`,
          boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
        }}
      >
        {[
          { label: 'Home', icon: <Home className="w-5 h-5" /> },
          { label: 'Wishlist', icon: <Heart className="w-5 h-5" /> },
          { label: 'My Bookings', icon: <CalendarDays className="w-5 h-5" /> },
          { label: 'Wallet', icon: <Wallet className="w-5 h-5" /> },
          { label: 'Profile', icon: <User className="w-5 h-5" /> },
        ].map((item) => {
          const active = activeNav === item.label;
          return (
            <button
              key={item.label}
              onClick={() => setActiveNav(item.label)}
              className="flex flex-col items-center gap-0.5 py-1 px-2 transition-colors"
              style={{ color: active ? colors.accent : colors.text.muted }}
            >
              {item.icon}
              <span className="text-[10px] font-medium leading-tight">{item.label}</span>
              {active && (
                <span
                  className="w-1 h-1 mt-0.5"
                  style={{ borderRadius: radius.full, backgroundColor: colors.accent }}
                />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}