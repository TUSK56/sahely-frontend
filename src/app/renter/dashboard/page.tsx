"use client";

import { useState, useEffect } from "react";
import Navbar from "@/src/components/shared/Navbar";
import {
  Heart,
  Search,
  MapPin,
  Calendar,
  Users,
  Star,
  ChevronRight,
  Bed,
  Gift,
} from "lucide-react";
import Link from "next/link";

import Sidebar from "@/src/components/layout/sidebar/sidebar";
import { addToWishlist, removeFromWishlist, isInWishlist, WishlistItem as StoreWishlistItem } from "@/src/lib/wishlistStore";

const colors = {
  primary: "#1B2A41",
  accent: "#C5A572",
  bg: "#FAFAF8",
  surface: "#FFFFFF",
  text: "#1A1A1A",
  secondary: "#5E6470",
};

interface Property {
  id: number;
  title: string;
  location: string;
  price: number;
  rating: number;
  beds: number;
  image: string;
  badge?: string;
}

const properties: Property[] = [
  {
    id: 1,
    title: "Villa Azur",
    location: "North Coast, Alexandria",
    price: 12500,
    rating: 4.9,
    beds: 4,
    image:
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80",
    badge: "PREMIUM SELECTION",
  },
  {
    id: 2,
    title: "CyanVilla",
    location: "Marassi, Sidi Abdel Rahman",
    price: 15500,
    rating: 4.8,
    beds: 5,
    image:
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80",
  },
  {
    id: 3,
    title: "The Marassi Loft",
    location: "Marassi, Sidi Abdel Rahman",
    price: 9200,
    rating: 5.0,
    beds: 2,
    image:
      "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&q=80",
  },
];

function PropertyCard({ property }: { property: Property }) {
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    setWishlisted(isInWishlist(property.id));
  }, [property.id]);

  const handleWishlistClick = () => {
    if (wishlisted) {
      removeFromWishlist(property.id);
      setWishlisted(false);
    } else {
      const item: StoreWishlistItem = {
        id: property.id,
        title: property.title,
        location: property.location,
        price: property.price,
        rating: property.rating,
        image: property.image,
        beds: property.beds,
        badge: property.badge,
        category: "Summer '24 Retreats",
      };
      addToWishlist(item);
      setWishlisted(true);
    }
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group border border-gray-100">
      <div className="relative h-40 overflow-hidden">
        <img
          src={property.image}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {property.badge && (
          <span className="absolute bottom-3 left-3 bg-[#1B2A41] text-white text-[9px] font-bold px-2 py-1 rounded tracking-wider uppercase">
            {property.badge}
          </span>
        )}
        <button
          onClick={handleWishlistClick}
          className="absolute top-3 right-3 w-8.5 h-8.5 bg-white rounded-full flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${wishlisted ? "fill-[#C5A572] text-[#C5A572]" : "text-[#C5A572]"}`}
          />
        </button>
      </div>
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
          <MapPin className="w-3.5 h-3.5" />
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

export default function HomePage() {
  const [searchLocation, setSearchLocation] = useState("");
  const [dates, setDates] = useState("");
  const [guests, setGuests] = useState("");
  const [cyanWishlisted, setCyanWishlisted] = useState(false);

  useEffect(() => {
    setCyanWishlisted(isInWishlist("cyan-1"));
  }, []);

  const handleCyanWishlistClick = () => {
    if (cyanWishlisted) {
      removeFromWishlist("cyan-1");
      setCyanWishlisted(false);
    } else {
      addToWishlist({
        id: "cyan-1",
        title: "Cyan Retreat",
        location: "North Coast",
        price: 9000,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
        beds: 3,
        category: "Summer '24 Retreats",
      });
      setCyanWishlisted(true);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: colors.bg }}>
      {/* Sidebar */}
      <Sidebar />
      {/* ── Main ── */}
      <main className="ml-[260px] flex-1 flex flex-col bg-[#F4EBE1]">
        {/* Top Navbar */}
        <Navbar bgColor="bg-[#F4EBE1]" />

        {/* Hero Section */}
        <div className="relative w-full h-[340px] overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=1400&q=80"
            alt="Mediterranean Coast"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#1B2A41]/40" />

          {/* Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 gap-2 pb-4">
            <h1 className="text-white text-[40px] font-bold drop-shadow-lg tracking-wide">
              Find Your Coast
            </h1>
            <p className="text-white/90 text-[14px] max-w-2xl leading-relaxed">
              Experience the Mediterranean like never before. Exclusive villas,
              curated stays, and seamless luxury.
            </p>

            {/* Search Bar داخل الـ hero */}
            <div className="w-full max-w-[780px] bg-white rounded-[16px] shadow-xl px-2 py-2 flex items-center mt-3">
              <div className="flex flex-col gap-0.5 flex-1 px-5 border-r border-gray-100">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C5A572]" />
                  <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#1B2A41]">
                    Location
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="Where to?"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="text-[13px] font-medium text-[#1A1A1A] outline-none placeholder-[#5E6470]/60 bg-transparent w-full"
                />
              </div>
              <div className="flex flex-col gap-0.5 flex-1 px-5 border-r border-gray-100">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#C5A572]" />
                  <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#1B2A41]">
                    Dates
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="Add dates"
                  value={dates}
                  onChange={(e) => setDates(e.target.value)}
                  className="text-[13px] font-medium text-[#1A1A1A] outline-none placeholder-[#5E6470]/60 bg-transparent w-full"
                />
              </div>
              <div className="flex flex-col gap-0.5 flex-1 px-5">
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#C5A572]" />
                  <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#1B2A41]">
                    Guests
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="Add guests"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="text-[13px] font-medium text-[#1A1A1A] outline-none placeholder-[#5E6470]/60 bg-transparent w-full"
                />
              </div>
              <button className="bg-[#1A1A1A] text-white px-6 py-3.5 rounded-[12px] text-[14px] font-semibold flex items-center gap-2 hover:bg-[#2A2A2A] transition-colors shrink-0">
                <Search className="w-4 h-4" /> Search
              </button>
            </div>
          </div>
        </div>

        {/* Content Wrapper */}
        <div className="max-w-[1280px] mx-auto w-full px-6 pb-8 pt-4">
          {/* Wave Rider */}
          <div className="bg-[#1B2A41] rounded-2xl px-6 py-9 flex items-center gap-4 mb-5">
            <div className="w-[44px] h-[44px] rounded-xl bg-[#2E7BB4] flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-6 h-6 text-white"
              >
                <path
                  d="M4 12c2 0 3-2 5-2s3 2 5 2 3-2 5-2M4 16c2 0 3-2 5-2s3 2 5 2 3-2 5-2M4 8c2 0 3-2 5-2s3 2 5 2 3-2 5-2"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <p className="text-white font-bold text-sm">Wave Rider</p>
                <span className="text-[#4A9FD4] text-[11px] font-medium bg-[#2E7BB4]/20 px-2.5 py-0.5 rounded-full">
                  47 ★ this season
                </span>
              </div>
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mb-2 w-full">
                <div className="h-full w-[58%] bg-[#C5A572] rounded-full" />
              </div>
              <p className="text-white/40 text-xs">33 ★ to Coastal Regular</p>
            </div>
            <button className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center shrink-0 hover:bg-white/5 transition-colors">
              <ChevronRight className="w-4 h-4 text-white/40" />
            </button>
          </div>

          {/* Book with Confidence */}
          <div
            className="relative rounded-2xl overflow-hidden mb-6 h-30 flex items-center px-6 shadow-sm"
            style={{
              background:
                "linear-gradient(135deg, #C5A572 0%, #B8935A 50%, #A07840 100%)",
            }}
          >
            <div className="absolute right-8 top-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-black/8" />
            <div className="absolute right-24 top-1/2 -translate-y-1/2 w-56 h-56 rounded-full bg-black/5" />
            <div className="relative z-10">
              <h2 className="text-[#1B2A41] text-xl font-bold leading-tight">
                Book with
                <br />
                Confidence
              </h2>
              <p className="text-[#1B2A41]/70 text-[13px] mt-1 font-medium">
                Secure payments, verified properties.
              </p>
            </div>
          </div>

          {/* Featured Properties */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[#1A1A1A] font-bold text-lg">
                Featured Properties
              </h2>
              <Link
                href="/renter/properties"
                className="text-[#C5A572] text-sm font-semibold hover:underline"
              >
                See All
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {properties.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          </div>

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
                <button className="self-start border border-[#C5A572] text-[#C5A572] text-xs font-semibold px-5 py-2.5 rounded-full hover:bg-[#C5A572] hover:text-[#1B2A41] transition-colors">
                  Explore Luxury Collection
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden flex-1 flex flex-col shadow-sm group">
              <div
                className="relative overflow-hidden"
                style={{ height: "160px" }}
              >
                <img
                  src="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80"
                  alt="Cyan Retreat"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <button
                  onClick={handleCyanWishlistClick}
                  className="absolute top-3 right-3 w-8.5 h-8.5 bg-white rounded-full flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${cyanWishlisted ? "fill-[#C5A572] text-[#C5A572]" : "text-[#C5A572]"}`}
                  />
                </button>
              </div>
              <div className="p-4 flex-1">
                <div className="flex items-start justify-between mb-1">
                  <h3 className="font-semibold text-[#1A1A1A] text-sm">
                    Cyan Retreat
                  </h3>
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-[#C5A572] text-[#C5A572]" />
                    <span className="text-xs font-semibold">4.8</span>
                  </div>
                </div>
                <p className="text-[#5E6470] text-xs flex items-center gap-1 mb-3">
                  <MapPin className="w-3 h-3" />
                  Almaza Bay, Marina Matrouh
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                  <div>
                    <span className="font-bold text-sm text-[#1A1A1A]">
                      EGP 18,000
                    </span>
                    <span className="text-[#5E6470] text-xs"> / night</span>
                  </div>
                  <div className="flex items-center gap-1 text-[#5E6470]">
                    <Bed className="w-3.5 h-3.5" />
                    <span className="text-xs">6 Beds</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Top Services */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[#1A1A1A] font-bold text-lg">Top Services</h2>
              <Link
                href="/renter/services"
                className="text-[#C5A572] text-sm font-semibold hover:underline"
              >
                See All
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 h-[200px]">
              <div className="bg-[#1B2A41] rounded-2xl px-6 py-5 flex flex-col justify-between h-full cursor-pointer hover:bg-[#243652] transition-colors">
                <span className="text-white/50 text-[10px] font-bold uppercase tracking-[0.2em]">
                  Private Chef
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-white font-bold text-4xl">1,200</span>
                  <span className="text-white/50 text-sm">From EGP</span>
                </div>
              </div>
              <div className="flex flex-col gap-3 h-full">
                <div className="bg-[#EFEFEF] rounded-2xl px-5 py-4 flex flex-col justify-between flex-1 cursor-pointer hover:bg-gray-200 transition-colors">
                  <span className="text-[#5E6470] text-[10px] font-bold uppercase tracking-[0.2em]">
                    Airport Transfer
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-[#1B2A41] font-bold text-3xl">
                      800
                    </span>
                    <span className="text-[#5E6470] text-sm">From EGP</span>
                  </div>
                </div>
                <div className="bg-[#6B9ECA] rounded-2xl px-5 py-4 flex flex-col justify-between flex-1 cursor-pointer hover:opacity-90 transition-opacity">
                  <span className="text-white/70 text-[10px] font-bold uppercase tracking-[0.2em]">
                    Beach Setup
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-white font-bold text-3xl">400</span>
                    <span className="text-white/70 text-sm">From EGP</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Explore North Coast */}
          <div className="mb-6">
            <h2 className="text-[#1A1A1A] font-bold text-lg mb-4">
              Explore North Coast
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {[
                {
                  name: "Marassi",
                  img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80",
                },
                {
                  name: "Hacienda Bay",
                  img: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=400&q=80",
                },
                {
                  name: "Azure Coast",
                  img: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=400&q=80",
                },
              ].map((loc) => (
                <div
                  key={loc.name}
                  className="relative rounded-2xl overflow-hidden h-28 cursor-pointer group shadow-sm"
                >
                  <img
                    src={loc.img}
                    alt={loc.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-[#1B2A41]/35 group-hover:bg-[#1B2A41]/15 transition-colors" />
                  <div className="absolute bottom-3 left-0 w-full text-center">
                    <span className="text-white font-bold text-sm drop-shadow-md">
                      {loc.name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Invite Friends */}
          <div className="mb-8 bg-[#1B2A41] rounded-2xl px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-[#243652] transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#C5A572]/20 flex items-center justify-center shrink-0">
                <Gift className="w-5 h-5 text-[#C5A572]" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold mb-0.5">
                  Invite friends, earn 15 ★
                </p>
                <p className="text-white/40 text-xs">
                  When they book & complete a stay
                </p>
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
      </main>
    </div>
  );
}
