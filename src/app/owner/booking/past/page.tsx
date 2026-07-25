"use client";

import Link from "next/link";
import Navbar from "@/src/components/shared/Navbar";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { usePastOwnerBookings } from "@/src/features/hooks/usePastOwnerBookings";
import { BookingHeader } from "../components/BookingHeader";
import { BookingCard } from "../components/BookingCard";
import { PastBookingGuest } from "../components/PastBookingGuest";
import { PastBookingRating } from "../components/PastBookingRating";
import { formatCurrency } from "@/src/lib/utils";
import PastBookingsSkeleton from "./components/PastBookingsSkeleton";
import PastBookingsEmptyState from "./components/PastBookingsEmptyState";

export default function PastBookingsPage() {
  const { bookings, isLoading, error, refetch } = usePastOwnerBookings();
  const isEmpty = !isLoading && !error && bookings.length === 0;

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col bg-bg-[#F5F0E8] min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <BookingHeader activeTabLabel="Past" />

          {isLoading ? (
            <PastBookingsSkeleton />
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : isEmpty ? (
            <PastBookingsEmptyState />
          ) : (
            <div className="flex flex-col gap-5">
              {bookings.map((booking) => (
                <div key={booking.id} className="relative">
                  <Link
                    href={`/owner/booking/past/${booking.id}`}
                    aria-label={`View ${booking.propertyName} booking details`}
                    className="absolute inset-x-0 top-0 z-10 h-48 sm:h-56"
                  />
                  <BookingCard
                    image={booking.image}
                    propertyName={booking.propertyName}
                    propertyInfo={booking.propertyInfo}
                    badgeLabel="Done"
                    badgeClassName="bg-[#00000066] !rounded-full !py-1"
                  >
                    <Link
                      href={`/owner/booking/past/${booking.id}`}
                      className="block"
                    >
                      <PastBookingGuest
                        name={booking.hostName}
                        avatarUrl={booking.hostAvatar}
                        statusNote={booking.statusNote}
                      />
                      <div className="flex items-center flex-wrap gap-2 pt-3 sm:pt-4">
                        <span className="border border-gray-300 text-[#4B5563] text-xs
                     font-medium px-3 py-1.5 rounded-md">
                          {booking.dateRange}
                        </span>
                        <span className="border border-gray-300 text-[#4B5563] text-xs
                     font-medium px-3 py-1.5 rounded-md">
                          {booking.guestsInfo}
                        </span>
                        <span className="border border-gray-300 text-[#4B5563] text-xs
                     font-medium px-3 py-1.5 rounded-md">
                          {formatCurrency(booking.price)}
                        </span>
                      </div>
                    </Link>
                    <PastBookingRating />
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
