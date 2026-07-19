"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { getUpcomingRenterBookingDetail } from "@/src/services/ownerRentersService";
import type { UpcomingRenterBookingDetail } from "@/src/types/ownerRenters";
import { BookingDetailGallery } from "../components/BookingDetailGallery";
import { BookingDetailHeader } from "../components/BookingDetailHeader";
import { BookingDetailGuest } from "../components/BookingDetailGuest";
import { BookingDetailInfo } from "../components/BookingDetailInfo";

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<UpcomingRenterBookingDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    getUpcomingRenterBookingDetail(id)
      .then((data) => {
        if (!cancelled) setBooking(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load booking");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex bg-[#F5F0E8]">
        <main className="flex-1 flex flex-col min-w-0">
          <Navbar />
          <div className="flex-1 px-4 sm:px-6 lg:px-8 pt-5">
            <div className="h-56 sm:h-64 rounded-2xl bg-gray-200/70 animate-pulse" />
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex bg-[#F5F0E8]">
        <main className="flex-1 flex flex-col min-w-0">
          <Navbar />
          <div className="flex-1 px-4 sm:px-6 lg:px-8 pt-5">
            <ErrorState message={error} />
          </div>
        </main>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex bg-[#F5F0E8]">
        <main className="flex-1 flex flex-col min-w-0">
          <Navbar />
          <div className="flex flex-1 items-center justify-center text-sm text-[#5E6470]">
            Booking not found.
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-5 pt-5">
          <div className="mb-4 flex flex-col gap-1">
            <h1 className="text-2xl font-bold text-[#1B2A4E]">Bookings</h1>
            <p className="text-sm text-[#5E6470]">Accepted bookings only</p>
          </div>

          <BookingDetailGallery
            images={booking.images}
            propertyName={booking.propertyName}
            badgeLabel="Upcoming"
          />

          <BookingDetailHeader
            propertyName={booking.propertyName}
            location={booking.location}
            quickFacts={booking.quickFacts}
          />

          <BookingDetailGuest
            name={booking.guestName}
            avatarUrl={booking.guestAvatarUrl}
            email={booking.guestEmail}
            phone={booking.guestPhone}
          />

          <BookingDetailInfo
            orderNo={booking.orderNo}
            checkIn={booking.checkIn}
            checkOut={booking.checkOut}
            guestsBreakdown={booking.guestsBreakdown}
            payout={booking.payout}
            totalCharged={booking.totalCharged}
          />
        </div>
      </main>
    </div>
  );
}
