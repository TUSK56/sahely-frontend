"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";
import Navbar from "@/src/components/shared/Navbar";
import {
  ChevronLeft,
  MapPin,
  Star,
  Home,
  Building,
  TrendingUp,
  Clock,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";

interface ReferredProperty {
  id: string;
  title: string;
  location: string;
  price: number;
  rating: number;
  reviewsCount: number;
  image: string;
  tags: string[];
  status: "Active" | "Not Listed";
  statusText: string;
}

const referredProperties: ReferredProperty[] = [
  {
    id: "ref-1",
    title: "Azure Beach Villa",
    location: "Placenta Bay",
    price: 4500,
    rating: 4.8,
    reviewsCount: 124,
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    tags: ["VILLA", "3 GUESTS", "POOL", "PETS"],
    status: "Active",
    statusText: "Accepted • Live",
  },
  {
    id: "ref-2",
    title: "Marassi Chalet",
    location: "Marassi, Sidi Abdel Rahman",
    price: 6200,
    rating: 4.9,
    reviewsCount: 86,
    image: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80",
    tags: ["CHALET", "8 GUESTS", "SEA VIEW"],
    status: "Active",
    statusText: "Accepted • Live",
  },
  {
    id: "ref-3",
    title: "Cyan Villa",
    location: "Marassi, Sidi Abdel Rahman",
    price: 7100,
    rating: 4.9,
    reviewsCount: 86,
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    tags: ["CHALET", "6 GUESTS", "SEA VIEW"],
    status: "Active",
    statusText: "Accepted • Live",
  },
  {
    id: "ref-4",
    title: "White Sand Chalet",
    location: "Hacienda Bay, North Coast",
    price: 3800,
    rating: 4.7,
    reviewsCount: 53,
    image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80",
    tags: ["VILLA", "4 GUESTS", "BEACH"],
    status: "Active",
    statusText: "Accepted • Live",
  },
  {
    id: "ref-5",
    title: "Golden Dunes",
    location: "Sidi Heneish, North Coast",
    price: 3800,
    rating: 4.7,
    reviewsCount: 53,
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&q=80",
    tags: ["VILLA", "4 GUESTS", "BEACH"],
    status: "Active",
    statusText: "Accepted • Live",
  },
  {
    id: "ref-6",
    title: "Lagoon Retreat",
    location: "Almaza Bay, Marsa Matrouh",
    price: 6200,
    rating: 4.8,
    reviewsCount: 64,
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
    tags: ["CHALET", "6 GUESTS", "SEA VIEW"],
    status: "Active",
    statusText: "Accepted • Live",
  },
  {
    id: "ref-7",
    title: "Under Review Villa",
    location: "North Coast, Alexandria",
    price: 5200,
    rating: 0,
    reviewsCount: 0,
    image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80",
    tags: ["VILLA", "6 GUESTS"],
    status: "Not Listed",
    statusText: "Under Review",
  },
  {
    id: "ref-8",
    title: "Pending Beach Chalet",
    location: "Marassi, Sidi Abdel Rahman",
    price: 4900,
    rating: 0,
    reviewsCount: 0,
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
    tags: ["CHALET", "4 GUESTS", "POOL"],
    status: "Not Listed",
    statusText: "Pending Approval",
  },
];

export default function ReferredPropertiesPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"all" | "active" | "notListed">("all");

  const filteredProperties = referredProperties.filter((p) => {
    if (activeTab === "all") return true;
    if (activeTab === "active") return p.status === "Active";
    if (activeTab === "notListed") return p.status === "Not Listed";
    return true;
  });

  const activeCount = referredProperties.filter((p) => p.status === "Active").length;
  const notListedCount = referredProperties.filter((p) => p.status === "Not Listed").length;

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] referred-properties-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .referred-properties-page { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      {/* Broker Sidebar */}
      <BrokerSidebar />

      <div className="flex-1 flex flex-col min-w-0 md:ml-[260px] pt-16 md:pt-0">
        {/* Top Navbar */}
        <Navbar bgColor="bg-white" />

        {/* Page Content wrapper */}
        <div className="w-full px-8 pb-8 pt-4">
          
          {/* Gold Tier Banner Card */}
          <div className="bg-[#1B2A4E] rounded-[24px] p-6 mb-8 text-white relative overflow-hidden shadow-lg border border-white/5">
            <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-white/[0.02] border border-white/5 pointer-events-none" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10 mb-6">
              {/* Gold Tier Header */}
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#C5A572]/20 flex items-center justify-center border border-[#C5A572]/30">
                  <Home className="w-5 h-5 text-[#C5A572]" />
                </div>
                <div>
                  <span className="font-bold text-base tracking-tight text-white">Gold Tier</span>
                </div>
              </div>
              
              {/* Progress bar text description */}
              <div className="text-right">
                <span className="text-[11px] text-white/50 font-medium">42% to Elite</span>
              </div>
            </div>

            {/* Linear Progress Bar */}
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mb-8 relative z-10">
              <div className="h-full w-[42%] bg-gradient-to-r from-[#C5A572] to-[#C5A059] rounded-full" />
            </div>

            {/* Stat counts row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4 relative z-10 text-center">
              <div className="border-r border-white/10 last:border-none">
                <p className="font-bold text-3xl tracking-tight text-white mb-0.5">55</p>
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Properties</p>
              </div>
              <div className="border-r border-white/10 last:border-none">
                <p className="font-bold text-3xl tracking-tight text-white mb-0.5">312k</p>
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Total Earned</p>
              </div>
              <div className="border-r border-white/10 last:border-none">
                <p className="font-bold text-3xl tracking-tight text-white mb-0.5">18.2k</p>
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">This Month</p>
              </div>
              <div>
                <p className="font-bold text-3xl tracking-tight text-white mb-0.5">5.4k</p>
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Pending</p>
              </div>
            </div>
          </div>

          {/* Title Header with Back Button */}
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => router.push("/broker/dashboard")}
              className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#1B2A41] hover:text-[#C5A572] shadow-sm hover:shadow transition-all duration-300 shrink-0"
              aria-label="Go Back"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-[#1B2A41] font-bold text-[28px] tracking-tight">Referred Properties</h1>
              <p className="text-[#5E6470] text-xs font-semibold mt-0.5">
                {activeCount} accepted & live · guest ready
              </p>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2.5 mb-4 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 border ${
                activeTab === "all"
                  ? "bg-[#1B2A41] text-white border-[#1B2A41] shadow-sm"
                  : "bg-white text-[#5E6470] hover:bg-gray-50 border-gray-100"
              }`}
            >
              All {referredProperties.length}
            </button>
            <button
              onClick={() => setActiveTab("active")}
              className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 border ${
                activeTab === "active"
                  ? "bg-[#1B2A41] text-white border-[#1B2A41] shadow-sm"
                  : "bg-white text-[#5E6470] hover:bg-gray-50 border-gray-100"
              }`}
            >
              Active {activeCount}
            </button>
            <button
              onClick={() => setActiveTab("notListed")}
              className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 border ${
                activeTab === "notListed"
                  ? "bg-[#1B2A41] text-white border-[#1B2A41] shadow-sm"
                  : "bg-white text-[#5E6470] hover:bg-gray-50 border-gray-100"
              }`}
            >
              Not Listed {notListedCount}
            </button>
          </div>

          {/* Information Disclaimer */}
          <p className="text-[#5E6470] text-[12.5px] font-medium leading-relaxed mb-6">
            Only properties accepted by Sahely and live for guests appear here — with the details renters see.
          </p>

          {/* Properties Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {filteredProperties.map((property) => (
              <Link
                key={property.id}
                href={`/broker/referred/${property.id}`}
                className="bg-white rounded-[20px] overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 flex flex-col group/card cursor-pointer"
              >
                {/* Image & Status Badge */}
                <div className="relative h-48 overflow-hidden shrink-0">
                  <img
                    src={property.image}
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                  {/* Status Badge */}
                  <span
                    className={`absolute top-4 right-4 text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm text-white ${
                      property.status === "Active"
                        ? "bg-[#1B7A43]"
                        : property.statusText === "Pending Approval"
                        ? "bg-[#E25C3D]"
                        : "bg-gray-500"
                    }`}
                  >
                    {property.statusText}
                  </span>
                </div>

                {/* Card Details */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Rating & Review counts */}
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Star className="w-3.5 h-3.5 fill-[#C5A572] text-[#C5A572]" />
                      <span className="text-xs font-bold text-[#1A1A1A]">
                        {property.rating > 0 ? property.rating.toFixed(1) : "New"}
                      </span>
                      {property.reviewsCount > 0 && (
                        <span className="text-xs text-[#5E6470] font-medium">
                          ({property.reviewsCount})
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-[#1A1A1A] text-sm mb-1 leading-snug">
                      {property.title}
                    </h3>

                    {/* Location */}
                    <p className="text-[#5E6470] text-xs flex items-center gap-1 mb-3.5">
                      <MapPin className="w-3 h-3 text-[#C5A572] shrink-0" />
                      {property.location}
                    </p>

                    {/* Amenities tags */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {property.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[9px] font-bold px-2 py-0.5 rounded bg-[#EFEFEF] text-[#5E6470] tracking-wider"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Pricing row */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                    <div>
                      <span className="text-[#1A1A1A] font-extrabold text-sm">
                        EGP {property.price.toLocaleString()}
                      </span>
                      <span className="text-[#5E6470] text-xs font-medium"> / night</span>
                    </div>
                    <span className="text-[10px] font-bold text-[#C5A572] group-hover/card:underline flex items-center gap-0.5">
                      View details
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Footer branding */}
          <div className="text-center py-6 border-t border-gray-200/40 mt-12">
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
