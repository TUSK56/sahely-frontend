"use client";

import { useParams } from "next/navigation";

import Navbar from "@/src/components/shared/Navbar";
import { MOCK_BOOKING_DETAILS } from "../data/bookingDetails";
import { BookingDetailGallery } from "../components/BookingDetailGallery";
import { BookingDetailHeader } from "../components/BookingDetailHeader";
import { BookingDetailGuest } from "../components/BookingDetailGuest";
import { BookingDetailInfo } from "../components/BookingDetailInfo";
import { BookingDetailChecklist } from "../components/BookingDetailChecklist";

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const booking = MOCK_BOOKING_DETAILS.find((b) => b.id === id);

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
            badgeLabel={booking.badgeLabel}
          />

          <BookingDetailHeader
            propertyName={booking.propertyName}
            location={booking.location}
            quickFacts={booking.quickFacts}
          />

          <BookingDetailGuest
            name={booking.guest.name}
            avatarUrl={booking.guest.avatarUrl}
            rating={booking.guest.rating}
            trips={booking.guest.trips}
            joinedYear={booking.guest.joinedYear}
          />

          <BookingDetailInfo
            orderNo={booking.orderNo}
            checkIn={booking.checkIn}
            checkOut={booking.checkOut}
            guestsBreakdown={booking.guestsBreakdown}
            payout={booking.payout}
          />

          <BookingDetailChecklist
            note={booking.checklistNote}
            items={booking.checklist}
          />
        </div>

   <div className="border-t border-[#EDEBE6] bg-[#F5F0E8] pb-4">
  <div
    className="mx-auto max-w-xl border border-[#EDEBE6]
   "
  >
    <button
      type="button"
      className="w-full rounded-xl bg-[#1B2A41] py-3 text-sm
      font-bold text-white transition-colors hover:bg-[#243652]
      cursor-pointer"
    >
      Start checklist
    </button>
  </div>
</div>
      </main>
    </div>
  );
}
