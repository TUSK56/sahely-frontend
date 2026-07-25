"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import { Loader2, AlertCircle, Calendar } from "lucide-react";
import { BookingHeaderTabs } from "../components/BookingHeaderTabs";
import { BookingStayView, type StayDetails } from "../components/BookingStayView";
import {
  getBookingById,
  getMyBookings,
} from "@/src/app/renter/booking/bookingService";
import { classifyBookings } from "@/src/features/bookings/classifyBookings";
import { onBookingsChanged } from "@/src/lib/bookingsSync";

function bookingToStayDetails(booking: {
  propertyId: string;
  id: string;
  numberOfGuests: number;
  checkIn: string;
  checkOut: string;
  status: string;
  paymentStatus?: string;
}): StayDetails {
  return {
    propertyId: booking.propertyId,
    bookingId: booking.id,
    guestCount: booking.numberOfGuests,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    status: booking.status,
    paymentStatus: booking.paymentStatus,
  };
}

function ActiveBookingContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("id");

  const [stay, setStay] = useState<StayDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadActiveStay() {
      try {
        setLoading(true);
        setError(null);

        if (bookingId) {
          // Load this specific booking directly, so the page keeps working
          // after a refresh (the id lives in the URL, not in memory).
          const response = await getBookingById(bookingId);
          setStay(bookingToStayDetails(response.data));
          return;
        }

        // No id in the URL (e.g. an old bookmark) — fall back to whichever
        // booking currently qualifies as "active" for this renter.
        const response = await getMyBookings();
        const { active } = classifyBookings(response.data || []);
        setStay(active ? bookingToStayDetails(active) : null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load your active stay.");
      } finally {
        setLoading(false);
      }
    }

    loadActiveStay();
    // Owner approve/reject actions dispatch this so an already-mounted
    // booking view picks up the change without a manual refresh.
    return onBookingsChanged(loadActiveStay);
  }, [bookingId]);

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

  if (!stay) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <BookingHeaderTabs activeTabLabel="Active" />
          <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="w-16 h-16 rounded-full bg-[#F5F3EF] flex items-center justify-center mb-4">
              <Calendar className="w-8 h-8 text-[#C5A572]" />
            </div>
            <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">No active stay</h3>
            <p className="text-[#5E6470] text-sm max-w-xs leading-relaxed">
              You don't have any active bookings right now.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <BookingStayView
      stay={stay}
      activeTabLabel="Active"
      notFoundMessage="No active stay found."
    />
  );
}

export default function ActiveBookingPage() {
  return (
    <Suspense fallback={null}>
      <ActiveBookingContent />
    </Suspense>
  );
}
