"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import {
  Search,
  MapPin,
  Calendar,
  Users,
  Star,
  ChevronRight,
  Bed,
  Building2,
  CheckCircle2,
  XCircle,
  BarChart3,
} from "lucide-react";
import Link from "next/link";
import { useOwnerProperties } from "@/src/features/hooks/useOwnerProperties";
import type { OwnerProperty as ApiOwnerProperty } from "@/src/types/ownerProperty";
import { useOwnerSearchQuery } from "@/src/features/context/OwnerSearchContext";
import { getOwnerMonthlyRevenue } from "@/src/services/ownerWalletService";

function formatCompactEgp(amount: number): string {
  if (amount >= 1000) return `${(amount / 1000).toFixed(1)}k`;
  return amount.toLocaleString();
}

interface DashboardProperty {
  id: string;
  title: string;
  location: string;
  price: number;
  rating: number;
  beds: number;
  image: string;
  badge?: string;
  tags: string[];
  guests?: number;
}

function mapToDashboardProperty(p: ApiOwnerProperty): DashboardProperty {
  const location = [p.city, p.governorate].filter(Boolean).join(", ") || "North Coast, Egypt";
  const price = Number(p.nightlyRate) || p.basePricePerNight / 100 || 0;

  return {
    id: p.id,
    title: p.title,
    location,
    price,
    rating: p.totalReviews > 0 ? Number(p.averageRating) : 0,
    beds: p.bedrooms,
    image: p.coverImageUrl ?? "",
    // TODO: `/properties/mine` currently does not include amenities, so
    // Beachfront/Pool cannot be derived for owner dashboard cards yet.
    tags: [],
    guests: p.maxGuests,
  };
}

const cyanRetreat: DashboardProperty = {
  id: "s4-cyan",
  title: "Cyan Retreat",
  location: "Almaza Bay, Marsa Matrouh",
  price: 18000,
  rating: 4.8,
  beds: 5,
  image:
    "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
  tags: [],
};

interface PendingRequest {
  id: string;
  guestName: string;
  rating: number;
  avatar: string;
  property: string;
  dates: string;
  guests: number;
}

const initialRequests: PendingRequest[] = [
  {
    id: "req-1",
    guestName: "Omar Khalil",
    rating: 4.9,
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    property: "Azure Villa",
    dates: "Jun 21-25",
    guests: 4,
  },
];

function PropertyCard({ property }: { property: DashboardProperty }) {
  const router = useRouter();
  return (
    <div
      onClick={() => router.push(`/owner/stay/property/${property.id}`)}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group border border-gray-100 cursor-pointer"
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
      </div>
      <div className="p-3.5">
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-semibold text-[#1A1A1A] text-sm">
            {property.title}
          </h3>
          {property.rating > 0 && (
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-[#C5A572] text-[#C5A572]" />
              <span className="text-xs font-semibold text-[#1A1A1A]">
                {property.rating.toFixed(1)}
              </span>
            </div>
          )}
        </div>
        <p className="text-[#5E6470] text-xs flex items-center gap-1.5 mb-3">
          <MapPin className="w-3.5 h-3.5 text-[#C5A572]" />
          {property.location}
        </p>
        {(property.tags.length > 0 || property.guests) && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {property.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#EFEFEF] text-[#5E6470]"
              >
                {tag}
              </span>
            ))}
            {property.guests && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#EFEFEF] text-[#5E6470]">
                {property.guests} Guests
              </span>
            )}
          </div>
        )}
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

export default function OwnerDashboardPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "beachfront" | "pool">("all");
  const [requests, setRequests] = useState<PendingRequest[]>(initialRequests);
  const [heroLocation, setHeroLocation] = useState("");
  const [heroCheckIn, setHeroCheckIn] = useState("");
  const [heroCheckOut, setHeroCheckOut] = useState("");
  const [heroGuests, setHeroGuests] = useState(0);
  const { properties, isLoading, error } = useOwnerProperties();
  const searchQuery = useOwnerSearchQuery();

  const [monthlyRevenue, setMonthlyRevenue] = useState<number | null>(null);
  const [revenueLoading, setRevenueLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setRevenueLoading(true);
    getOwnerMonthlyRevenue()
      .then((amount) => {
        if (!cancelled) setMonthlyRevenue(amount);
      })
      .catch(() => {
        if (!cancelled) setMonthlyRevenue(null);
      })
      .finally(() => {
        if (!cancelled) setRevenueLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeProperties = properties
    .filter((p) => p.status === "active")
    .map(mapToDashboardProperty);

  const filteredProperties = activeProperties.filter((p) => {
    if (filter === "all") return true;
    if (filter === "beachfront") {
      return p.tags.some((tag) => /beach|beachfront/i.test(tag));
    }
    if (filter === "pool") {
      return p.tags.some((tag) => /pool/i.test(tag));
    }
    return true;
  });

  const searchedProperties = filteredProperties.filter(
    (p) =>
      searchQuery.trim() === "" ||
      p.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const handleApprove = (id: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  };

  const handleDecline = (id: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  };

  const handleHeroSearch = () => {
    const params = new URLSearchParams();
    if (heroLocation.trim()) params.set("location", heroLocation.trim());

    const dates = [heroCheckIn, heroCheckOut].filter(Boolean).join(" to ");
    if (dates) params.set("dates", dates);
    if (heroGuests > 0) params.set("guests", String(heroGuests));

    const query = params.toString();
    router.push(query ? `/owner/search?${query}` : "/owner/search");
  };

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] owner-dashboard w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .owner-dashboard { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-white" />

        <div className="relative w-full h-[340px] overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=1400&q=80"
            alt="Mediterranean Coast"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#1B2A41]/40" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 gap-2 pb-4">
            <h1 className="text-white text-[40px] font-bold drop-shadow-lg tracking-wide">
              Find Your Coast
            </h1>
            <p className="text-white/90 text-[13px] max-w-2xl leading-relaxed">
              Experience the Mediterranean like never before. Exclusive
              villas, curated stays, and seamless luxury.
            </p>
            <div className="w-full max-w-[700px] bg-white rounded-[16px] shadow-xl px-2 py-2 flex flex-wrap items-center mt-3 gap-y-2">
              <div className="flex flex-col gap-0.5 flex-1 min-w-[45%] md:min-w-0 px-5 md:border-r border-gray-100">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C5A572]" />
                  <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#1B2A41]">
                    Location
                  </span>
                </div>
                <input
                  type="text"
                  value={heroLocation}
                  onChange={(e) => setHeroLocation(e.target.value)}
                  placeholder="Where to?"
                  className="text-[13px] font-medium text-[#1A1A1A] outline-none placeholder-[#5E6470]/60 bg-transparent w-full font-sans"
                />
              </div>
              <div className="flex flex-col gap-0.5 flex-1 min-w-[45%] md:min-w-0 px-5 md:border-r border-gray-100">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#C5A572]" />
                  <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#1B2A41]">
                    Dates
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="date"
                    value={heroCheckIn}
                    onChange={(e) => setHeroCheckIn(e.target.value)}
                    aria-label="Check-in date"
                    className="min-w-0 text-[11px] font-medium text-[#1A1A1A] outline-none bg-transparent font-sans"
                  />
                  <span className="text-[#5E6470]/60">–</span>
                  <input
                    type="date"
                    value={heroCheckOut}
                    onChange={(e) => setHeroCheckOut(e.target.value)}
                    aria-label="Check-out date"
                    className="min-w-0 text-[11px] font-medium text-[#1A1A1A] outline-none bg-transparent font-sans"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-0.5 flex-1 px-5">
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#C5A572]" />
                  <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#1B2A41]">
                    Guests
                  </span>
                </div>
                <input
                  type="number"
                  min={0}
                  value={heroGuests || ""}
                  onChange={(e) => setHeroGuests(Math.max(0, Number(e.target.value) || 0))}
                  placeholder="Add guests"
                  className="text-[13px] font-medium text-[#1A1A1A] outline-none placeholder-[#5E6470]/60 bg-transparent w-full font-sans"
                />
              </div>
              <button onClick={handleHeroSearch} className="w-full md:w-auto justify-center bg-[#1A1A1A] text-white px-6 py-3.5 rounded-[12px] text-[14px] font-semibold flex items-center gap-2 hover:bg-[#2A2A2A] transition-colors shrink-0">
                <Search className="w-4 h-4" /> Search
              </button>
            </div>
          </div>
        </div>

        <div className="w-full px-8 pb-8 pt-4">
          {/* Wave Rider */}
          <div
            onClick={() => router.push("/owner/stay/mawsem")}
            className="relative overflow-hidden bg-[#1B2A41] rounded-[24px] p-6 mb-6 border border-white/5 shadow-md flex flex-col gap-4 cursor-pointer"
          >
            <div className="absolute -right-20 top-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-white/[0.04] border border-white/[0.08] pointer-events-none" />
            <div className="relative z-10 flex justify-between items-center w-full">
              <div className="flex items-center gap-4">
                <div className="w-[48px] h-[48px] rounded-[14px] bg-gradient-to-br
                 from-[#0EA5E9] to-[#22D3EE] flex items-center 
                 justify-center shrink-0 shadow-md">
                  <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-white">
                    <path
                      d="M2 12c3-2 5 2 8 0s5-2 8 0 4-1 6-2M2 16c3-2 5 2 8 0s5-2 8 0 4-1 6-2M2 8c3-2 5 2 8 0s5-2 8 0 4-1 6-2"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="flex flex-col gap-0.5">
                  <h3 className="text-white text-[19px] font-bold tracking-tight">
                    Wave Rider
                  </h3>
                  <p className="text-[#38BDF8] text-[13px] font-semibold">
                    47 ★ this season
                  </p>
                </div>
              </div>
              <button
                onClick={() => router.push("/owner/stay/mawsem")}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
            <div className="relative z-10 w-full">
              <div className="h-[7px] bg-white/10 rounded-full overflow-hidden w-full">
                <div className="h-full w-[70%] bg-gradient-to-r from-[#C5A572] to-[#D4AF37] rounded-full" />
              </div>
            </div>
            <div className="relative z-10 flex justify-between items-center w-full">
              <p className="text-white/60 text-[12.5px] font-medium">
                33 ★ to Coastal Regular
              </p>
            </div>
          </div>

          {/* Book with Confidence */}
          <div
            className="relative rounded-[24px] overflow-hidden mb-6 h-[150px] flex items-center px-8 shadow-md border border-[#C5A572]/20"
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
              <h2 className="text-[#12233E] text-[24px] font-bold leading-tight tracking-tight">
                Book with
                <br />
                Confidence
              </h2>
              <p className="text-[#12233E]/85 text-[14.5px] mt-1.5 font-medium max-w-sm">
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
                className={`px-4 py-2 rounded-full text-sm font-semibold capitalize transition-colors whitespace-nowrap shrink-0 ${
                  filter === f
                    ? "bg-[#1B2A41] text-white"
                    : "bg-white text-[#5E6470] hover:bg-gray-100"
                }`}
              >
                {f === "all" ? "All" : f}
              </button>
            ))}
          </div>

          {searchQuery.trim() !== "" && (
            <p className="text-[#5E6470] text-sm mb-3">
              Showing results for{" "}
              <span className="text-[#1A1A1A] font-medium">
                &quot;{searchQuery.trim()}&quot;
              </span>
            </p>
          )}

          {/* Properties Grid */}
          {isLoading && (
            <p className="text-[#5E6470] text-sm mb-5">Loading your properties...</p>
          )}
          {error && !isLoading && (
            <p className="text-[#D64545] text-sm mb-5">Couldn&apos;t load properties: {error}</p>
          )}
          {!isLoading && !error && searchedProperties.length === 0 && (
            <p className="text-[#5E6470] text-sm mb-5">
              No properties match &quot;{searchQuery.trim()}&quot;.
            </p>
          )}
          {!isLoading && !error && searchedProperties.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
              {searchedProperties.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          )}

          {/* Exclusive Partnership + Cyan Retreat */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative rounded-2xl overflow-hidden w-full md:flex-[1.5] h-56 shadow-sm group">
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
            <div className="flex-1 flex flex-col">
              <PropertyCard property={cyanRetreat} />
            </div>
          </div>

          {/* Your dashboard stats */}
          <div className="mb-6">
            <h2 className="text-[#1A1A1A] font-bold text-lg mb-4">
              Your dashboard
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 text-center">
                <p className="text-[#1B2A41] font-bold text-3xl mb-1">
                  {properties.filter((p) => p.status !== "deleted").length}
                </p>
                <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wider">
                  Properties
                </p>
              </div>
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 text-center">
                <p className="text-[#1B2A41] font-bold text-3xl mb-1">—</p>
                <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wider">
                  Active Bookings
                </p>
              </div>
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 text-center">
                <p className="text-[#1B2A41] font-bold text-3xl mb-1">
                  {revenueLoading ? "…" : formatCompactEgp(monthlyRevenue ?? 0)}
                </p>
                <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wider">
                  EGP / Month
                </p>
              </div>
            </div>
          </div>

          {/* List a new property */}
          <div
            className="mb-8 rounded-2xl px-6 py-5 flex items-center justify-between cursor-pointer shadow-md hover:opacity-95 transition-opacity"
            style={{
              background:
                "linear-gradient(135deg, #816639 0%, #A28755 50%, #C3A978 100%)",
            }}
            onClick={() => router.push("/owner/properties/new")}
          >
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-[#12233E]/10 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-[#12233E]" />
              </div>
              <div>
                <p className="text-[#12233E] text-sm font-bold mb-0.5">
                  List a new property
                </p>
                <p className="text-[#12233E]/70 text-xs">
                  Reach thousands of verified renters
                </p>
              </div>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#12233E] flex items-center justify-center shrink-0 text-white text-lg font-bold">
              +
            </div>
          </div>

          {/* Pending Requests */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[#1A1A1A] font-bold text-lg">
                Pending Requests
              </h2>
              <Link
                href="/owner/requests"
                className="text-[#C5A572] text-sm font-semibold hover:underline"
              >
                View all · {requests.length}
              </Link>
            </div>
            {requests.length === 0 ? (
              <div className="bg-white rounded-2xl px-6 py-8 text-center border border-gray-100">
                <p className="text-[#5E6470] text-sm">
                  No pending requests right now.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl px-6 py-4 shadow-sm border border-gray-100 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={req.avatar}
                        alt={req.guestName}
                        className="w-11 h-11 rounded-full object-cover"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-semibold text-[#1A1A1A]">
                            {req.guestName}
                          </p>
                          <Star className="w-3 h-3 fill-[#C5A572] text-[#C5A572]" />
                          <span className="text-xs font-semibold text-[#5E6470]">
                            {req.rating}
                          </span>
                        </div>
                        <p className="text-xs text-[#5E6470]">
                          {req.property} · {req.dates} · {req.guests} guests
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleApprove(req.id)}
                        className="flex items-center gap-1.5 bg-[#1B7A43] text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-[#166135] transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => handleDecline(req.id)}
                        className="flex items-center gap-1.5 border border-[#D64545] text-[#D64545] text-xs font-semibold px-4 py-2 rounded-full hover:bg-[#D64545]/10 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Portfolio Insights */}
          <div
            className="mb-8 bg-[#1B2A41] rounded-2xl px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-[#243652] transition-colors"
            onClick={() => router.push("/owner/Portfolio")}
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#C5A572]/20 flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5 text-[#C5A572]" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold mb-0.5">
                  Portfolio Insights
                </p>
                <p className="text-white/40 text-xs">Compare all properties</p>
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
      </div>
    </div>
  );
}
