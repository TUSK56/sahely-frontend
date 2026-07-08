import Link from "next/link";
import Navbar from "@/src/components/shared/Navbar";
import { BookingHeader } from "../components/BookingHeader";
import { BookingCard } from "../components/BookingCard";
import { BookingGuest } from "../components/BookingGuest";
import { BookingTags } from "../components/BookingTags";
import { MOCK_UPCOMING_BOOKINGS } from "../data/upcomingBookings";

export default function UpcomingBookingsPage() {
  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col bg-bg-[#F5F0E8] min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <BookingHeader activeTabLabel="Upcoming" />

          <div className="flex flex-col gap-5">
            {MOCK_UPCOMING_BOOKINGS.map((booking) => (
              <Link key={booking.id} href={`/owner/booking/property/${booking.id}`}>
                <BookingCard
                  image={booking.image}
                  imageGrayscale={booking.imageGrayscale}
                  propertyName={booking.propertyName}
                  propertyInfo={booking.propertyInfo}
                  badgeLabel="Upcoming"
                  badgeClassName="bg-[#1B2A4ECC]"
                >
                  <BookingGuest
                    name={booking.hostName}
                    avatarUrl={booking.hostAvatar}
                    rating={booking.rating}
                    meta={`${booking.trips} trips`}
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
        </div>
      </main>
    </div>
  );
}
