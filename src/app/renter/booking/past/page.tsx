"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Loader2, AlertCircle, Calendar } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
import { BookingHeaderTabs } from "../components/BookingHeaderTabs";
import { PastStayCard, type PastStay } from "../components/PastStayCard";
import { StayReviewPrompt } from "../components/StayReviewPrompt";
import {
  getMyBookings,
  getBookingById,
  type BookingItemResponse,
} from "@/src/app/renter/booking/bookingService";
import { getPropertyById } from "@/src/app/renter/propertyService";
import { classifyBookings, sortPastByMostRecentCheckOut } from "@/src/features/bookings/classifyBookings";
import { onBookingsChanged } from "@/src/lib/bookingsSync";
import { formatPropertyTime } from "@/src/lib/utils";

// GET /bookings/my doesn't return per-night/fee breakdown fields on every
// booking (only when the raw entity carries them — see priceBreakdown on
// BookingItemResponse) or a property-level check-in/out time at all — those
// only exist on GET /bookings/:id's detail response and the property's own
// amenities, fetched separately below (bookingToStayEnrichment) for whichever
// stay is actually on screen, not eagerly for every past stay.
function mapBookingToPastStay(booking: BookingItemResponse): PastStay {
  const checkInDate = new Date(booking.checkIn);
  const checkOutDate = new Date(booking.checkOut);
  const nights = Math.max(
    1,
    Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24))
  );

  // Prefer the backend's own real per-night/fee breakdown when this booking
  // carries one; only approximate via division when it doesn't (this is the
  // one place `cleaningPlusVat` is a client-side guess rather than a real
  // field, and only because no real equivalent was returned for this
  // booking specifically).
  const breakdown = booking.priceBreakdown;
  const pricePerNight = breakdown ? breakdown.pricePerNight : Math.round(booking.totalPrice / nights);
  const cleaningPlusVat = breakdown
    ? breakdown.serviceFee + breakdown.securityDeposit + breakdown.otherFees
    : booking.totalPrice - pricePerNight * nights;

  return {
    id: booking.id,
    propertyId: booking.propertyId,
    title: booking.title,
    location: booking.location || "North Coast, Egypt",
    image: booking.propertyImage || null,
    bookingNumber: booking.bookingRef,
    checkInDate: booking.checkIn,
    checkOutDate: booking.checkOut,
    guests: `${booking.numberOfGuests} ${booking.numberOfGuests === 1 ? "Guest" : "Guests"}`,
    nights,
    pricePerNight,
    cleaningPlusVat,
    included: [],
  };
}

function PastBookingsContent() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id");
  const { basePath } = useRoleBasePath();

  const [stays, setStays] = useState<PastStay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);

  async function loadPastStays() {
    try {
      setLoading(true);
      setError(null);
      const response = await getMyBookings();
      const { past } = classifyBookings(response.data || []);
      const mapped = sortPastByMostRecentCheckOut(past).map(mapBookingToPastStay);
      setStays(mapped);
      const requestedIndex = mapped.findIndex((s) => s.id === requestedId);
      setIndex(requestedIndex >= 0 ? requestedIndex : 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load past stays.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPastStays();
    // Refetches only on the explicit "something changed" signal (e.g. a
    // successful action elsewhere) — the backend is the only thing that
    // ever moves a booking to Past, this just picks up that it already did.
    const unsubscribe = onBookingsChanged(loadPastStays);
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const currentStayId = stays[index]?.id;
  useEffect(() => {
    const current = stays.find((s) => s.id === currentStayId);
    if (!current) return;
    let cancelled = false;
    Promise.all([
      getPropertyById(current.propertyId).catch(() => null),
      getBookingById(current.id).catch(() => null),
    ]).then(([propertyRes, detailRes]) => {
      if (cancelled) return;
      const property = propertyRes?.data;
      const detail = detailRes?.data;
      if (!property && !detail) return;
      setStays((prev) =>
        prev.map((s) => {
          if (s.id !== currentStayId) return s;
          return {
            ...s,
            title: property?.title || s.title,
            location: property?.location
              ? `${property.location.city}, ${property.location.country}`
              : s.location,
            image: property?.images?.[0] || s.image,
            included: property?.amenities?.length ? property.amenities.map((a) => a.label) : s.included,
            // Property's real checkInTime/checkOutTime (confirmed backend
            // field) takes priority; the booking detail endpoint's own
            // checkInTime/checkOutTime is only a fallback for older data.
            checkInTime: property?.checkInTime
              ? formatPropertyTime(property.checkInTime)
              : detail?.checkInTime || s.checkInTime,
            checkOutTime: property?.checkOutTime
              ? formatPropertyTime(property.checkOutTime)
              : detail?.checkOutTime || s.checkOutTime,
          };
        })
      );
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStayId]);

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

            <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">
              No past stays yet
            </h3>

            <p className="text-[#5E6470] text-sm max-w-xs leading-relaxed mb-6">
              Your completed stays will appear here once you've finished a trip.
            </p>

            <Link
              href={`${basePath}/dashboard`}
              className="inline-flex items-center justify-center rounded-xl bg-[#1B2A41] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#243754]"
            >
              Explore Properties
            </Link>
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

        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm font-medium text-[#5E6470]">
          Stay {index + 1} of {stays.length}
        </p>

         {stays.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
              aria-label="Previous stay"
              className="flex h-8 w-8 items-center cursor-pointer justify-center rounded-full border border-[#EDEBE6] text-[#5E6470] transition-colors hover:border-[#1B2A41] hover:text-[#1B2A41] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
 
 <span className="text-sm text-[#5E6470]">
{index + 1}</span>
            <button
              onClick={() =>
                setIndex((i) => Math.min(stays.length - 1, i + 1))
              }
              disabled={index === stays.length - 1}
              aria-label="Next stay"
              className="flex h-8 w-8 items-center justify-center cursor-pointer rounded-full border border-[#EDEBE6] text-[#5E6470] transition-colors hover:border-[#1B2A41] hover:text-[#1B2A41] disabled:cursor-not-allowed disabled:opacity-40"
            >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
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
