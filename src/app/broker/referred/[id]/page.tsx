"use client";

import { useParams, useRouter } from "next/navigation";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";
import Navbar from "@/src/components/shared/Navbar";
import {
  ChevronLeft,
  MapPin,
  Star,
  DollarSign,
  TrendingUp,
  Eye,
  Calendar as CalendarIcon,
} from "lucide-react";
import React from "react";
import { getPropertyImages } from "@/src/lib/utils";

interface PropertyDetail {
  title: string;
  location: string;
  price: number;
  rating: number;
  reviewsCount: number;
  image: string;
  tags: string[];
  statusText: string;
  ownerName: string;
  ownerAvatar: string;
  ownerSubtitle: string;
  commissionRate: string;
  bookingsCount: number;
  nightsRented: number;
  commissionEarned: number;
  pendingCommission: number;
  occupancyRate: string;
  viewsPerWeek: string;
}

// Default fallback data for Azure Beach Villa
const azureBeachVillaData: PropertyDetail = {
  title: "Azure Beach Villa",
  location: "Hacienda Bay • North Coast",
  price: 4500,
  rating: 4.8,
  reviewsCount: 12,
  image: "",
  tags: ["Villa", "320 m²", "6 Guests", "Pool"],
  statusText: "Live",
  ownerName: "Layla Mansour",
  ownerAvatar: "https://randomuser.me/api/portraits/women/44.jpg",
  ownerSubtitle: "Established Host • Joined 2023",
  commissionRate: "4%",
  bookingsCount: 24,
  nightsRented: 96,
  commissionEarned: 41200,
  pendingCommission: 2400,
  occupancyRate: "88%",
  viewsPerWeek: "1.2k",
};

// Simple list to map other properties
const mockDataMap: Record<string, Partial<PropertyDetail>> = {
  "ref-2": {
    title: "Marassi Chalet",
    location: "Marassi, Sidi Abdel Rahman",
    tags: ["Chalet", "240 m²", "8 Guests", "Sea View"],
    image: "",
    commissionEarned: 32000,
  },
  "ref-3": {
    title: "Cyan Villa",
    location: "Marassi, Sidi Abdel Rahman",
    tags: ["Chalet", "280 m²", "6 Guests", "Sea View"],
    image: "",
    commissionEarned: 38500,
  },
};

export default function ReferredPropertyDetailPage() {
  const router = useRouter();
  const params = useParams();
  const propertyId = params?.id as string;

  // Retrieve property detailed info, resolving image via getPropertyImages()
  const rawTarget = {
    ...azureBeachVillaData,
    ...(mockDataMap[propertyId] || {}),
  };
  const resolvedImage = getPropertyImages(rawTarget)[0] ?? rawTarget.image;

  const propertyDetails: PropertyDetail = {
    ...rawTarget,
    image: resolvedImage,
  };

  // Calendar dates details for June 2026
  // Sunday-start grid. June 1 2026 is a Monday.
  // We represent days of the month.
  // Day types: "past-blocked", "ongoing", "upcoming", "available", "empty" (padding days)
  const calendarDays = [
    // Padding for Sunday (starts on Monday)
    { day: "", type: "empty" },
    { day: "1", type: "available" },
    { day: "2", type: "available" },
    { day: "3", type: "available" },
    { day: "4", type: "past-blocked" },
    { day: "5", type: "past-blocked" },
    { day: "6", type: "past-blocked" },
    { day: "7", type: "available" },
    { day: "8", type: "available" },
    { day: "9", type: "available" },
    { day: "10", type: "available" },
    { day: "11", type: "available" },
    { day: "12", type: "available" },
    { day: "13", type: "available" },
    { day: "14", type: "ongoing" },
    { day: "15", type: "ongoing" },
    { day: "16", type: "ongoing" },
    { day: "17", type: "ongoing" },
    { day: "18", type: "ongoing" },
    { day: "19", type: "available" },
    { day: "20", type: "available" },
    { day: "21", type: "upcoming" },
    { day: "22", type: "upcoming" },
    { day: "23", type: "upcoming" },
    { day: "24", type: "upcoming" },
    { day: "25", type: "upcoming" },
    { day: "26", type: "available" },
    { day: "27", type: "available" },
    { day: "28", type: "available" },
    { day: "29", type: "available" },
    { day: "30", type: "available" },
  ];

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] referred-property-detail-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .referred-property-detail-page { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      {/* Broker Sidebar */}
      <BrokerSidebar />

      <div className="flex-1 flex flex-col min-w-0 md:ml-[260px] pt-16 md:pt-0">
        {/* Top Navbar */}
        <Navbar bgColor="bg-white" />

        <div className="w-full px-8 pb-8 pt-4">
          
          {/* Header Row with Back Button */}
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => router.push("/broker/referred")}
              className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#1B2A41] hover:text-[#C5A572] shadow-sm hover:shadow transition-all duration-300 shrink-0"
              aria-label="Go Back"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm font-semibold text-[#5E6470]">Back to referred properties</span>
          </div>

          {/* Property Banner Card */}
          <div className="bg-white rounded-[24px] overflow-hidden shadow-sm border border-gray-100 mb-6">
            {/* Cover Image Block */}
            <div className="relative h-64 md:h-80 overflow-hidden bg-[#EAEAEA]">
              {propertyDetails.image ? (
                <img
                  src={propertyDetails.image}
                  alt={propertyDetails.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#B8BCC4]">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
                    <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
              
              {/* Status Badge */}
              <span className="absolute top-4 right-4 bg-[#1B7A43] text-white text-[10px] font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                {propertyDetails.statusText}
              </span>

              {/* Banner Text Overlay */}
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-1">{propertyDetails.title}</h1>
                <p className="text-white/80 text-sm flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#C5A572] shrink-0" />
                  {propertyDetails.location}
                </p>
              </div>
            </div>

            {/* Tags area */}
            <div className="p-5 flex flex-wrap gap-2 border-t border-gray-50 bg-gray-50/50">
              {propertyDetails.tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-white text-xs font-semibold px-4 py-2 rounded-xl text-[#5E6470] border border-gray-100 shadow-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Owner Profile Card */}
          <div className="mb-6">
            <h2 className="text-[#1B2A41] font-bold text-lg mb-3">Owner</h2>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
              <img
                src={propertyDetails.ownerAvatar}
                alt={propertyDetails.ownerName}
                className="w-12 h-12 rounded-full object-cover shadow-sm shrink-0"
              />
              <div>
                <p className="font-bold text-sm text-[#1A1A1A]">{propertyDetails.ownerName}</p>
                <p className="text-xs text-[#5E6470] mt-0.5">{propertyDetails.ownerSubtitle}</p>
              </div>
            </div>
          </div>

          {/* Availability Calendar Card */}
          <div className="mb-6">
            <h2 className="text-[#1B2A41] font-bold text-lg mb-3">Availability</h2>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              
              {/* Month navigation */}
              <div className="flex items-center justify-between mb-4">
                <span className="font-bold text-sm text-[#1B2A41]">June 2026</span>
                <div className="flex gap-2">
                  <button className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 hover:text-[#1B2A41] transition-colors">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 hover:text-[#1B2A41] transition-colors">
                    <ChevronLeft className="w-4 h-4 rotate-180" />
                  </button>
                </div>
              </div>

              {/* Day headers */}
              <div className="grid grid-cols-7 text-center mb-2">
                {["S", "M", "T", "W", "T", "F", "S"].map((d, index) => (
                  <span key={index} className="text-xs font-semibold text-[#9AA1AC] py-1">{d}</span>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-y-2.5 gap-x-1.5 text-center mb-6">
                {calendarDays.map((c, index) => {
                  if (c.type === "empty") {
                    return <div key={index} />;
                  }

                  let bgClass = "bg-transparent text-[#1B2A41]";
                  if (c.type === "past-blocked") {
                    bgClass = "bg-[#F4EBE1] text-[#A28755] font-semibold rounded-lg";
                  } else if (c.type === "ongoing") {
                    bgClass = "bg-[#1B7A43] text-white font-semibold rounded-lg shadow-sm";
                  } else if (c.type === "upcoming") {
                    bgClass = "bg-[#1B2A41] text-white font-semibold rounded-lg shadow-sm";
                  }

                  return (
                    <div
                      key={index}
                      className={`h-9 flex items-center justify-center text-xs font-medium ${bgClass}`}
                    >
                      {c.day}
                    </div>
                  );
                })}
              </div>

              {/* Calendar Legend */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 border-t border-gray-50 text-[11px] text-[#5E6470] font-semibold">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-[#1B7A43] shrink-0" />
                  <span>Ongoing</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-[#1B2A41] shrink-0" />
                  <span>Upcoming</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-[#F4EBE1] shrink-0" />
                  <span>Past / Blocked</span>
                </div>
              </div>

            </div>
          </div>

          {/* Earnings Breakdown Table */}
          <div className="mb-6">
            <h2 className="text-[#1B2A41] font-bold text-lg mb-3">Your earnings from this property</h2>
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
              <div className="divide-y divide-gray-50 text-xs font-semibold text-[#5E6470]">
                
                {/* Rate row */}
                <div className="flex items-center justify-between px-6 py-4">
                  <span>Your commission rate</span>
                  <span className="text-[#1A1A1A] font-bold">{propertyDetails.commissionRate}</span>
                </div>

                {/* Bookings row */}
                <div className="flex items-center justify-between px-6 py-4">
                  <span>Bookings (season)</span>
                  <span className="text-[#1A1A1A] font-bold">{propertyDetails.bookingsCount}</span>
                </div>

                {/* Nights row */}
                <div className="flex items-center justify-between px-6 py-4">
                  <span>Nights rented</span>
                  <span className="text-[#1A1A1A] font-bold">{propertyDetails.nightsRented}</span>
                </div>

                {/* Earned row */}
                <div className="flex items-center justify-between px-6 py-4">
                  <span>Commission earned</span>
                  <span className="text-[#1B7A43] font-bold text-sm">
                    EGP {propertyDetails.commissionEarned.toLocaleString()}
                  </span>
                </div>

                {/* Pending row (highlighted) */}
                <div className="flex items-center justify-between px-6 py-4 bg-[#F4EBE1]/40 border-l-4 border-[#A28755]">
                  <span className="text-[#A28755]">Pending commission</span>
                  <span className="text-[#A28755] font-bold text-sm">
                    EGP {propertyDetails.pendingCommission.toLocaleString()}
                  </span>
                </div>

              </div>
            </div>
          </div>

          {/* Listing Performance Cards */}
          <div className="mb-8">
            <h2 className="text-[#1B2A41] font-bold text-lg mb-3">Listing performance</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Rating metrics card */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col justify-between h-28">
                <div className="flex items-center gap-1.5">
                  <Star className="w-5 h-5 fill-[#C5A572] text-[#C5A572]" />
                  <span className="text-xl font-bold text-[#1A1A1A]">{propertyDetails.rating.toFixed(1)}</span>
                </div>
                <p className="text-[11px] text-[#5E6470] font-semibold">
                  {propertyDetails.reviewsCount} reviews · Top 5%
                </p>
              </div>

              {/* Occupancy card */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col justify-between h-28">
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="w-5 h-5 text-[#1B7A43]" />
                  <span className="text-xl font-bold text-[#1A1A1A]">{propertyDetails.occupancyRate}</span>
                </div>
                <p className="text-[11px] text-[#5E6470] font-semibold">
                  Occupancy · +12% from last season
                </p>
              </div>

              {/* Views card */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col justify-between h-28">
                <div className="flex items-center gap-1.5">
                  <Eye className="w-5 h-5 text-[#1B2A41]" />
                  <span className="text-xl font-bold text-[#1A1A1A]">{propertyDetails.viewsPerWeek}</span>
                </div>
                <p className="text-[11px] text-[#5E6470] font-semibold">
                  Views/wk · High interaction rate
                </p>
              </div>

            </div>
          </div>

          {/* View Public Listing Button */}
          <button
            onClick={() => router.push(`/broker/property/${propertyId}`)}
            className="w-full bg-[#1B2A41] text-white py-4 rounded-2xl font-bold hover:bg-[#243652] active:scale-[0.99] transition-all text-center block shadow-sm mb-12"
          >
            View public listing
          </button>

        </div>
      </div>
    </div>
  );
}
