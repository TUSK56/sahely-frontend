"use client";

import { useParams } from "next/navigation";

import Navbar from "@/src/components/shared/Navbar";
import { usePastOwnerBookingDetail } from "@/src/features/hooks/usePastOwnerBookingDetail";
import { PastBookingDetailGallery } from "../components/PastBookingDetailGallery";
import { PastBookingDetailHeader } from "../components/PastBookingDetailHeader";
import { PastBookingDetailGuest } from "../components/PastBookingDetailGuest";
import { PastBookingDetailChecklist } from "../components/PastBookingDetailChecklist";
import { BookingDetailInfo } from "../../property/components/BookingDetailInfo";
import { PastBookingDetailActions } from "../components/PastBookingDetailActions";

export default function PastBookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { booking, isLoading, error, refetch } = usePastOwnerBookingDetail(id);

  if (isLoading || error || !booking) {
    return (
      <div className="min-h-screen flex bg-[#F5F0E8]">
        <main className="flex-1 flex flex-col min-w-0">
          <Navbar />
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-sm text-[#5E6470]">
            {isLoading ? (
              "Loading booking..."
            ) : error ? (
              <>
                {error}
                <button
                  type="button"
                  onClick={refetch}
                  className="text-xs font-semibold text-[#C9A04A] border-b border-[#C9A04A] cursor-pointer"
                >
                  Try Again
                </button>
              </>
            ) : (
              "Booking not found."
            )}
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

          <PastBookingDetailGallery
            images={booking.images}
            propertyName={booking.propertyName}
            badgeLabel={booking.badgeLabel}
          />

          <PastBookingDetailHeader
            propertyName={booking.propertyName}
            location={booking.location}
            quickFacts={booking.quickFacts}
          />

          <PastBookingDetailGuest
            name={booking.guest.name}
            statusNote={booking.guest.statusNote}
            staysCount={booking.guest.staysCount}
          />

          <BookingDetailInfo
            orderNo={booking.orderNo}
            checkIn={booking.checkIn}
            checkOut={booking.checkOut}
            guestsBreakdown={booking.guestsBreakdown}
            payout={booking.payout}
          />

          <PastBookingDetailChecklist
            note={booking.checklistNote}
            items={booking.checklist}
          />

          <PastBookingDetailActions
            guestRating={booking.guestRating}
            starsEarned={booking.starsEarned}
            showRateGuest={booking.showRateGuest}
          />
        </div>
      </main>
    </div>
  );
}
