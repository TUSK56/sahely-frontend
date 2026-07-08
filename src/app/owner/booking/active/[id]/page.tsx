"use client";

import { useParams } from "next/navigation";

import Navbar from "@/src/components/shared/Navbar";
import { MOCK_ACTIVE_BOOKING_DETAILS } from "../data/activeBookingDetails";
import { ActiveBookingGallery } from "../components/ActiveBookingGallery";
import { ActiveBookingFacts } from "../components/ActiveBookingFacts";
import { ActiveBookingGuest } from "../components/ActiveBookingGuest";
import { BookingDetailInfo } from "../../property/components/BookingDetailInfo";
import { ActiveBookingDetailActions } from "../components/ActiveBookingDetailActions";

export default function ActiveBookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const booking = MOCK_ACTIVE_BOOKING_DETAILS.find((b) => b.id === id);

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

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <div className="mb-4 flex flex-col gap-1">
            <h1 className="text-2xl font-bold text-[#1B2A4E]">Bookings</h1>
            <p className="text-sm text-[#5E6470]">Accepted bookings only</p>
          </div>

          <ActiveBookingGallery
            images={booking.images}
            propertyName={booking.propertyName}
            location={booking.location}
            badgeLabel={booking.badgeLabel}
          />
<div className=" p-3   " >
          <ActiveBookingFacts quickFacts={booking.quickFacts} />

          <ActiveBookingGuest
            name={booking.guest.name}
            avatarUrl={booking.guest.avatarUrl}
            rating={booking.guest.rating}
            statusNote={booking.guest.statusNote}
          />

          <BookingDetailInfo
            orderNo={booking.orderNo}
            checkIn={booking.checkIn}
            checkOut={booking.checkOut}
            guestsBreakdown={booking.guestsBreakdown}
            payout={booking.payout}
          />

        <div className="mt-4 ">
            <ActiveBookingDetailActions showRateGuest={booking.showRateGuest} />
          </div>
          
          </div>
        </div>
      </main>
    </div>
  );
}
