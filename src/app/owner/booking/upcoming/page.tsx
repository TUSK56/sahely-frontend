"use client";

import Link from "next/link";
import Navbar from "@/src/components/shared/Navbar";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { useUpcomingRenterBookings } from "@/src/features/hooks/useUpcomingRenterBookings";
import { BookingHeader } from "../components/BookingHeader";
import { BookingCard } from "../components/BookingCard";
import { BookingGuest } from "../components/BookingGuest";
import { BookingTags } from "../components/BookingTags";
import UpcomingBookingsSkeleton from "./components/UpcomingBookingsSkeleton";
import UpcomingBookingsEmptyState from "./components/UpcomingBookingsEmptyState";

export default function UpcomingBookingsPage() {
  const { bookings, isLoading, error, refetch } = useUpcomingRenterBookings();
  const isEmpty = !isLoading && !error && bookings.length === 0;

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col bg-bg-[#F5F0E8] min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <BookingHeader activeTabLabel="Upcoming" />

          {isLoading ? (
            <UpcomingBookingsSkeleton />
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : isEmpty ? (
            <UpcomingBookingsEmptyState />
          ) : (
            <div className="flex flex-col gap-5">
              {bookings.map((booking) => (
                <Link key={booking.id} href={`/owner/booking/property/${booking.id}`}>
                  <BookingCard
                    image={booking.image}
                    propertyName={booking.propertyName}
                    propertyInfo={booking.propertyInfo}
                    badgeLabel="Upcoming"
                    badgeClassName="bg-[#1B2A4ECC]"
                  >
                    <BookingGuest
                      name={booking.guestName}
                      avatarUrl={booking.guestAvatar}
                      meta={booking.meta}
                    />
                    <BookingTags
                      dateRange={booking.dateRange}
                      guestsInfo={booking.guestsInfo}
                      price={booking.price}
                    />
                  </BookingCard>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
