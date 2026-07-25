"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2, AlertCircle, Calendar } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import { BookingHeaderTabs } from "../components/BookingHeaderTabs";
import { PastStayCard, type PastStay } from "../components/PastStayCard";
import { StayReviewPrompt } from "../components/StayReviewPrompt";
import {
  getMyBookings,
  type BookingItemResponse,
} from "@/src/app/renter/booking/bookingService";
import { classifyBookings } from "@/src/features/bookings/classifyBookings";
import { onBookingsChanged } from "@/src/lib/bookingsSync";

const CHECK_IN_TIME = "2:00 PM";
const CHECK_OUT_TIME = "11:00 AM";

function mapBookingToPastStay(booking: BookingItemResponse): PastStay {
  const checkInDate = new Date(booking.checkIn);
  const checkOutDate = new Date(booking.checkOut);
  const nights = Math.max(
    1,
    Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24))
  );
  const pricePerNight = Math.round(booking.totalPrice / nights);
  const cleaningPlusVat = booking.totalPrice - pricePerNight * nights;

  return {
    id: booking.id,
    propertyName: booking.propertyName,
    location: booking.location || "North Coast, Egypt",
    image:
      booking.propertyImage ||
      "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=1200&q=80",
    bookingNumber: booking.bookingRef,
    checkIn: `${checkInDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${CHECK_IN_TIME}`,
    checkOut: `${checkOutDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${CHECK_OUT_TIME}`,
    guests: `${booking.numberOfGuests} ${booking.numberOfGuests === 1 ? "Guest" : "Guests"}`,
    nights,
    pricePerNight,
    cleaningPlusVat,
    included: ["Pool", "WiFi", "Beach Access", "Smart Lock"],
  };
}

function PastBookingsContent() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id");

  const [stays, setStays] = useState<PastStay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    async function loadPastStays() {
      try {
        setLoading(true);
        setError(null);
        const response = await getMyBookings();
        const { past } = classifyBookings(response.data || []);
        const mapped = past.map(mapBookingToPastStay);
        setStays(mapped);
        const requestedIndex = mapped.findIndex((s) => s.id === requestedId);
        setIndex(requestedIndex >= 0 ? requestedIndex : 0);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load past stays.");
      } finally {
        setLoading(false);
      }
    }

    loadPastStays();
    // Owner approve/reject actions dispatch this so an already-mounted
    // booking view picks up the change without a manual refresh.
    const unsubscribe = onBookingsChanged(loadPastStays);
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex flex-1 items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-[#C5A572]" />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-[#5E6470] text-sm">
          <AlertCircle className="h-6 w-6 text-red-500" />
          {error}
        </div>
      </main>
    );
  }

  if (stays.length === 0) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <BookingHeaderTabs activeTabLabel="Past" />
          <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="w-16 h-16 rounded-full bg-[#F5F3EF] flex items-center justify-center mb-4">
              <Calendar className="w-8 h-8 text-[#C5A572]" />
            </div>
            <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">No past stays yet</h3>
            <p className="text-[#5E6470] text-sm max-w-xs leading-relaxed">
              Your completed stays will appear here.
            </p>
          </div>
        </div>
      </main>
    );
  }

  const stay = stays[index]!;

  return (
    <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
      <Navbar />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
        <BookingHeaderTabs activeTabLabel="Past" />

        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-[#5E6470]">
            Showing {index + 1} of {stays.length} past stays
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
            {stays.map((s, i) => (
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
              onClick={() => setIndex((i) => Math.min(stays.length - 1, i + 1))}
              disabled={index === stays.length - 1}
              aria-label="Next stay"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#EDEBE6] text-[#5E6470] transition-colors hover:border-[#1B2A41] hover:text-[#1B2A41] disabled:opacity-40 disabled:cursor-default cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <PastStayCard stay={stay} />
          <StayReviewPrompt key={stay.id} propertyId={stay.id} />
        </div>
      </div>
    </main>
  );
}

export default function PastBookingsPage() {
  return (
    <Suspense fallback={null}>
      <PastBookingsContent />
    </Suspense>
  );
}
