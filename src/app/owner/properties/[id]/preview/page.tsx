"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/src/components/layout/OwnerSidebar/ownersidebar";
import Navbar from "@/src/components/shared/Navbar";

import {
  ChevronLeft,
  Heart,
  Star,
  Bed,
  Users,
  Waves,
  MapPin,
  PawPrint,
  Eye,
  CheckCircle2,
  Lock,
} from "lucide-react";

interface ListingStatusData {
  title: string;
  location: string;
  heroImage: string;
  rating: number;
  reviews: number;
  occupancy: number;
  price: string;
  tags: { icon: "villa" | "guests" | "pool" | "pets"; label: string; selected?: boolean }[];
  listed: boolean;
  protectedUntil: string;
}

const listingData: Record<string, ListingStatusData> = {
  p1: {
    title: "Azure Beach Villa",
    location: "Hacienda Bay · North Coast",
    heroImage:
      "https://images.unsplash.com/photo-1602002418082-a4443e081dd1?w=1400&q=80",
    rating: 4.8,
    reviews: 124,
    occupancy: 88,
    price: "EGP 4,500",
    
    tags: [
  { icon: "villa", label: "Villa" },
  { icon: "guests", label: "6 Guests" },
  { icon: "pool", label: "Pool" },
  { icon: "pets", label: "Pets", selected: true },
],
    listed: true,
    protectedUntil: "Jul 2024",
  },
};

const tagIcon = {
  villa: Bed,
  guests: Users,
  pool: Waves,
  pets: PawPrint,
};

export default function ListingStatusPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const data = listingData[params.id] ?? listingData.p1;

  const [listed, setListed] = useState(data.listed);

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] owner-listing-status">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .owner-listing-status { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <Sidebar  />

      <div className="flex-1 flex flex-col min-w-0 ml-[260px]">
        <Navbar bgColor="bg-white" />

        <div className="w-full px-8 pb-12 pt-6">
          {/* Breadcrumb */}
          <p className="text-xs text-[#5E6470] mb-4">
            <span>Portfolio</span>
            <span className="mx-1.5">/</span>
            <span>{data.title}</span>
            <span className="mx-1.5">/</span>
            <span className="text-[#1A1A1A] font-medium">Listing Status</span>
          </p>

         <div className="grid grid-cols-3 items-center mb-6">
  
  <div className="flex items-center gap-3">
    <button
      onClick={() => router.push(`/owner/properties/${params.id}`)}
      className="w-8 h-8 rounded-full border border-gray-200 bg-white flex items-center justify-center text-[#5E6470] hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors"
    >
      <ChevronLeft className="w-4 h-4" />
    </button>
    <h1 className="text-[#1A1A1A] font-bold text-3xl ">Listing status</h1>
  </div>

  
  <p className="text-[#5E6470] text-sm text-center py-2.5">
    How guests see {data.title} on the platform
  </p>

  
  <div />
</div>

          {/* Listing preview card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-5">
            <div className="relative w-full h-[280px]">
              <img
                src={data.heroImage}
                alt={data.title}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-4 left-4 flex items-center gap-1.5 bg-[#041B2A] text-[#ffffff] text-xs font-semibold px-3 py-1.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1B7A43]" /> Live · Bookable
              </span>
              <button className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/95 flex items-center justify-center">
                <Heart className="w-4 h-4 text-[#1A1A1A]" />
              </button>
              <div className="absolute inset-x-0 bottom-0 p-6">
  <h2 className="text-white text-2xl font-bold drop-shadow-lg">{data.title}</h2>
  <p className="text-white/85 text-sm font-medium mt-1 flex items-center gap-1.5">
    <MapPin className="w-3.5 h-3.5" />
    {data.location}
  </p>
</div>
            </div>

            <div className="px-6 py-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1 font-semibold text-[#1A1A1A]">
                    <Star className="w-4 h-4 fill-[#C5A572] text-[#C5A572]" />
                    {data.rating.toFixed(1)}
                    <span className="text-[#5E6470] font-normal">· {data.reviews} reviews</span>
                  </span>
                  <span className="text-[#5E6470]">{data.occupancy}% occupancy</span>
                </div>
                <p className="text-[#1A1A1A] font-bold text-2xl">
                  {data.price} <span className="text-[#5E6470] text-sm font-medium">/night</span>
                </p>
              </div>

            <div className="flex items-center gap-2">
  {data.tags.map((tag) => {
    const Icon = tagIcon[tag.icon];
    const isSelected = tag.selected; 
    return (
      <span
        key={tag.label}
        className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
          isSelected
            ? "bg-[#F4EBE1] border-[#C5A572] text-[#1A1A1A]"
            : "border-gray-200 text-[#1A1A1A]"
        }`}
      >
        <Icon
          className={`w-3.5 h-3.5 ${isSelected ? "text-[#D64545]" : ""}`}
        />
        {tag.label}
      </span>
    );
  })}
</div>
            </div>
          </div>

          {/* Visibility Control */}
          <div className="bg-white rounded-2xl px-6 py-9 shadow-sm border border-gray-100 mb-5">
            <div className="flex items-center gap-3 mb-4">
              <Eye className="w-5 h-5 text-[#5E6470]" />
              <div>
                <p className="text-[#1A1A1A] font-semibold text-sm">Visibility Control</p>
                <p className="text-[#5E6470] text-xs">Manage listing discoverability</p>
              </div>
            </div>

            <div className="flex items-center justify-between bg-[#F7F5F1] rounded-xl px-4 py-3.5">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#1B7A43]" />
                <div>
                  <p className="text-sm font-semibold text-[#1A1A1A]">Listed</p>
                  <p className="text-xs text-[#5E6470]">Visible &amp; accepting bookings</p>
                </div>
              </div>
              <button
                onClick={() => setListed((v) => !v)}
                className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                  listed ? "bg-[#1B7A43]" : "bg-gray-200"
                }`}
              >
                <span
                  className={`absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    listed ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Protected listing period */}
          <div className="bg-[#F4EBE1] border border-[#C5A572]/30 rounded-2xl px-6 py-9">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#C5A572] flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-[#8A6A2E] font-bold text-sm mb-1">Protected listing period</p>
                <p className="text-[#5E6470] text-sm">
                  New listings stay live for their first month — unlisting unlocks Jul 14.
                </p>
                <p className="text-[#5E6470] text-sm mt-2">
                  This keeps confirmed guests protected and is part of our{" "}
                  <button className="text-[#1A1A1A] font-semibold underline">
                    Terms &amp; Conditions
                  </button>
                  .
                </p>
                <p className="text-[#C5A572] text-xs mt-3">
                  Policy enforced until {data.protectedUntil}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}