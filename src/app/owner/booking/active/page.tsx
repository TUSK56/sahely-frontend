"use client";

import Link from "next/link";
import Navbar from "@/src/components/shared/Navbar";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { useActiveOwnerBookings } from "@/src/features/hooks/useActiveOwnerBookings";
import { BookingHeader } from "../components/BookingHeader";
import { BookingCard } from "../components/BookingCard";
import { BookingGuest } from "../components/BookingGuest";
import { BookingTags } from "../components/BookingTags";
import { BookingActions } from "../components/BookingActions";
import ActiveBookingsSkeleton from "./components/ActiveBookingsSkeleton";
import ActiveBookingsEmptyState from "./components/ActiveBookingsEmptyState";

export default function ActiveBookingsPage() {
  const { bookings, isLoading, error, refetch } = useActiveOwnerBookings();
  const isEmpty = !isLoading && !error && bookings.length === 0;

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col bg-bg-[#F5F0E8] min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <BookingHeader activeTabLabel="Active" />

          {isLoading ? (
            <ActiveBookingsSkeleton />
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : isEmpty ? (
            <ActiveBookingsEmptyState />
          ) : (
            <div className="flex flex-col gap-5">
              {bookings.map((booking) => (
                <div key={booking.id} className="relative">
                  <Link
                    href={`/owner/booking/active/${booking.id}`}
                    aria-label={`View ${booking.propertyName} booking details`}
                    className="absolute inset-x-0 top-0 z-10 h-48 sm:h-56"
                  />
                  <BookingCard
                    image={booking.image}
                    propertyName={booking.propertyName}
                    propertyInfo={booking.propertyInfo}
                    badgeLabel="Checked In"
                    badgeClassName="bg-[#166534] !rounded-full !py-1.5"
                  >
                    <Link
                      href={`/owner/booking/active/${booking.id}`}
                      className="block"
                    >
                      <BookingGuest
                        name={booking.hostName}
                        avatarUrl={booking.hostAvatar}
                        meta={booking.statusNote}
                      />
                      <BookingTags
                        dateRange={booking.dateRange}
                        guestsInfo={booking.guestsInfo}
                        price={booking.price}
                      />
                    </Link>
                    <BookingActions />
                  </BookingCard>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
