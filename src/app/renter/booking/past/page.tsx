"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import { BookingHeaderTabs } from "../components/BookingHeaderTabs";
import { PastStayCard, type PastStay } from "../components/PastStayCard";
import { StayReviewPrompt } from "../components/StayReviewPrompt";

// Replace with GET /api/bookings?status=past when the endpoint is available
const MOCK_PAST_STAYS: PastStay[] = [
  {
    id: "p1",
    propertyName: "Seashell Premium Loft",
    location: "North Coast, Egypt",
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=1200&q=80",
    bookingNumber: "SAHLY-6982",
    checkIn: "May 22, 2:00 PM",
    checkOut: "May 28, 11:00 AM",
    guests: "3 Adults",
    nights: 6,
    pricePerNight: 3200,
    cleaningPlusVat: 2100,
    included: ["Pool", "WiFi", "Smart Lock"],
  },
  {
    id: "p2",
    propertyName: "Golden Dunes",
    location: "Marsa Matrouh, Egypt",
    image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80",
    bookingNumber: "SAHLY-7120",
    checkIn: "May 18, 3:00 PM",
    checkOut: "May 22, 11:00 AM",
    guests: "2 Adults",
    nights: 4,
    pricePerNight: 3800,
    cleaningPlusVat: 2500,
    included: ["Pool", "WiFi", "Beach Access", "Smart Lock", "Pets OK"],
  },
  {
    id: "p3",
    propertyName: "Marassi North Shell",
    location: "North Coast, Egypt",
    image: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=1200&q=80",
    bookingNumber: "SAHLY-6540",
    checkIn: "Jun 10, 1:00 PM",
    checkOut: "Jun 15, 11:00 AM",
    guests: "4 Adults",
    nights: 5,
    pricePerNight: 4100,
    cleaningPlusVat: 2300,
    included: ["Pool", "WiFi", "Beach Access"],
  },
];

export default function PastBookingsPage() {
  const [index, setIndex] = useState(1);
  const stay = MOCK_PAST_STAYS[index];

  return (
    <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
      <Navbar />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
        <BookingHeaderTabs activeTabLabel="Past" />

        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-[#5E6470]">
            Showing {index + 1} of {MOCK_PAST_STAYS.length} past stays
          </p>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
              aria-label="Previous stay"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#EDEBE6] text-[#5E6470] transition-colors hover:border-[#1B2A41] hover:text-[#1B2A41] disabled:opacity-40 disabled:cursor-default cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            {MOCK_PAST_STAYS.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setIndex(i)}
                aria-label={`Go to stay ${i + 1}`}
                className={`h-7 w-7 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  i === index ? "bg-[#1B2A41] text-white" : "text-[#5E6470] hover:bg-white"
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setIndex((i) => Math.min(MOCK_PAST_STAYS.length - 1, i + 1))}
              disabled={index === MOCK_PAST_STAYS.length - 1}
              aria-label="Next stay"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#EDEBE6] text-[#5E6470] transition-colors hover:border-[#1B2A41] hover:text-[#1B2A41] disabled:opacity-40 disabled:cursor-default cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <PastStayCard stay={stay} />
          <StayReviewPrompt key={stay.id} />
        </div>
      </div>
    </main>
  );
}
