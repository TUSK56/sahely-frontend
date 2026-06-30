"use client";

import Link from "next/link";
import Sidebar from "@/src/components/layout/sidebar/Sidebar";
import Navbar from "@/src/components/shared/Navbar";
import {
  MapPin,
  BedDouble,
  Bath,
  Users,
  ChevronRight,
  Calendar,
} from "lucide-react";

type FilterTab = { label: string; href: string };

const FILTER_TABS: FilterTab[] = [
  { label: "All", href: "/renter/booking" },
  { label: "Upcoming", href: "/renter/booking/upcoming" },
  { label: "Active", href: "/renter/booking/active" },
  { label: "Past", href: "/renter/booking/past" },
];

interface UpcomingBooking {
  id: string;
  propertyName: string;
  location: string;
  checkIn: string;
  checkOut: string;
  checkInTime: string;
  checkOutTime: string;
  images: string[];
  badge?: string;
  guests: string;
  guestCount: number;
  beds: number;
  baths: number;
  about: string;
  pricePerNight: number;
  cleaningFee: number;
  nights: number;
  included: string[];
  host: { name: string; avatar: string };
}

const MOCK_UPCOMING: UpcomingBooking[] = [
  {
    id: "b2",
    propertyName: "The Horizon Penthouse",
    location: "Still Henishr, Marsa Matrouh",
    checkIn: "Aug 05, 2024",
    checkOut: "Aug 12, 2024",
    checkInTime: "14:00",
    checkOutTime: "11:00",
    images: [
      "https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=1200&q=80",
      "https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=600&q=80",
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&q=80",
    ],
    badge: "In 14 Days",
    guests: "2 Adults",
    guestCount: 2,
    beds: 2,
    baths: 2,
    about:
      "Rounded villa with a private pool perfectly located near shopping and downtown shops. Relaxed on our 3-bedroom and 2-room areas.",
    pricePerNight: 650,
    cleaningFee: 200,
    nights: 7,
    included: ["Pool", "Beach", "Spa", "Gym", "Meals"],
    host: {
      name: "Ask Sahely AI",
      avatar: "",
    },
  },
  {
    id: "b3",
    propertyName: "Cyan Waterfront Villa",
    location: "El Gouna, Red Sea",
    checkIn: "Sept 12, 2024",
    checkOut: "Sept 18, 2024",
    checkInTime: "15:00",
    checkOutTime: "11:00",
    images: [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80",
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=600&q=80",
      "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=600&q=80",
    ],
    badge: "In 42 Days",
    guests: "4 Adults, 2 Kids",
    guestCount: 6,
    beds: 3,
    baths: 3,
    about:
      "A stunning waterfront villa on the Red Sea with private beach access and panoramic sea views. Perfect for families and groups.",
    pricePerNight: 920,
    cleaningFee: 300,
    nights: 6,
    included: ["Beach", "Pool", "Wifi", "Parking", "Gym"],
    host: {
      name: "Ask Sahely AI",
      avatar: "",
    },
  },
];

const INCLUDED_COLORS: Record<string, string> = {
  Pool: "bg-blue-50 text-blue-600",
  Beach: "bg-cyan-50 text-cyan-600",
  Spa: "bg-purple-50 text-purple-600",
  Gym: "bg-orange-50 text-orange-600",
  Meals: "bg-green-50 text-green-600",
  Wifi: "bg-indigo-50 text-indigo-600",
  Parking: "bg-gray-100 text-gray-600",
};

function BookingDetailCard({ booking }: { booking: UpcomingBooking }) {
  const subtotal = booking.pricePerNight * booking.nights;
  const total = subtotal + booking.cleaningFee;

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm overflow-hidden">
      {/* Image gallery */}
      <div className="grid grid-cols-2 gap-1" style={{ height: 260 }}>
        <div className="col-span-1 row-span-2 relative overflow-hidden" style={{ height: 260 }}>
          <img
            src={booking.images[0]}
            alt={booking.propertyName}
            className="w-full h-full object-cover"
          />
          {booking.badge && (
            <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-[#1B2A41] text-[10px] font-bold px-3 py-1.5 rounded-full shadow-sm">
              {booking.badge}
            </span>
          )}
        </div>
        <div className="overflow-hidden" style={{ height: 129 }}>
          <img
            src={booking.images[1]}
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
        <div className="overflow-hidden" style={{ height: 129 }}>
          <img
            src={booking.images[2]}
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="p-5 flex flex-col gap-5">
        {/* About */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF] mb-2">
            About This Place
          </p>
          <h3 className="text-[#1A1A1A] font-bold text-base mb-1">
            {booking.propertyName}
          </h3>
          <p className="text-[#5E6470] text-sm leading-relaxed">{booking.about}</p>

          {/* Specs */}
          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-1.5 text-xs text-[#5E6470]">
              <BedDouble className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>{booking.beds} Beds</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#5E6470]">
              <Bath className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>{booking.baths} Baths</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#5E6470]">
              <Users className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>{booking.guestCount} Guests</span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#EDEBE6]" />

        {/* Location */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF] mb-2">
            Location
          </p>
          <div className="flex items-center gap-1.5 text-sm text-[#1A1A1A] mb-3">
            <MapPin className="w-3.5 h-3.5 text-[#C5A572] shrink-0" />
            <span>{booking.location}</span>
          </div>
          {/* Map placeholder */}
          <div className="w-full h-32 rounded-xl bg-[#F0EDE7] flex items-center justify-center overflow-hidden">
            <div className="flex flex-col items-center gap-1.5 text-[#9CA3AF]">
              <MapPin className="w-6 h-6 text-[#C5A572]" />
              <span className="text-xs">Open in Google Maps</span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#EDEBE6]" />

        {/* Reservation */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF] mb-3">
            Reservation
          </p>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#FAFAF8] rounded-xl p-3 border border-[#EDEBE6]">
              <p className="text-[10px] text-[#9CA3AF] uppercase tracking-wider mb-1">Check-in</p>
              <p className="text-sm font-semibold text-[#1A1A1A] leading-tight">{booking.checkIn}</p>
              <p className="text-xs text-[#C5A572] mt-0.5">{booking.checkInTime}</p>
            </div>
            <div className="bg-[#FAFAF8] rounded-xl p-3 border border-[#EDEBE6]">
              <p className="text-[10px] text-[#9CA3AF] uppercase tracking-wider mb-1">Check-out</p>
              <p className="text-sm font-semibold text-[#1A1A1A] leading-tight">{booking.checkOut}</p>
              <p className="text-xs text-[#C5A572] mt-0.5">{booking.checkOutTime}</p>
            </div>
            <div className="bg-[#FAFAF8] rounded-xl p-3 border border-[#EDEBE6]">
              <p className="text-[10px] text-[#9CA3AF] uppercase tracking-wider mb-1">Guests</p>
              <p className="text-sm font-semibold text-[#1A1A1A] leading-tight">{booking.guests}</p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#EDEBE6]" />

        {/* What's included */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF] mb-3">
            What&apos;s Included
          </p>
          <div className="flex flex-wrap gap-2">
            {booking.included.map((item) => (
              <span
                key={item}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                  INCLUDED_COLORS[item] ?? "bg-gray-100 text-gray-600"
                }`}
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#EDEBE6]" />

        {/* Price */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF] mb-3">
            Price
          </p>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5E6470]">
                ${booking.pricePerNight.toLocaleString()} × {booking.nights} nights
              </span>
              <span className="text-[#1A1A1A] font-medium">
                ${subtotal.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5E6470]">Cleaning fee</span>
              <span className="text-[#1A1A1A] font-medium">
                ${booking.cleaningFee.toLocaleString()}
              </span>
            </div>
            <div className="border-t border-[#EDEBE6] pt-2 flex items-center justify-between">
              <span className="text-[#1A1A1A] font-bold text-sm">Total</span>
              <span className="text-[#1A1A1A] font-bold text-sm">
                ${total.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#EDEBE6]" />

        {/* Host / support */}
        <div className="flex items-center justify-between bg-[#FAFAF8] rounded-xl p-3.5 border border-[#EDEBE6]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#1B2A41] flex items-center justify-center shrink-0">
              <span className="text-white text-xs font-bold">AI</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1A1A1A]">Ask Sahely AI</p>
              <p className="text-xs text-[#5E6470]">Need help with your stay?</p>
            </div>
          </div>
          <button className="text-[#C5A572] text-xs font-semibold flex items-center gap-0.5 hover:underline">
            Chat
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        {/* Cancel */}
        <button className="w-full py-2.5 rounded-xl border border-red-200 text-red-500 text-sm font-semibold hover:bg-red-50 transition-colors">
          Cancel Booking
        </button>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="w-16 h-16 rounded-full bg-[#F5F3EF] flex items-center justify-center mb-4">
        <Calendar className="w-8 h-8 text-[#C5A572]" />
      </div>
      <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">No upcoming bookings</h3>
      <p className="text-[#5E6470] text-sm max-w-xs leading-relaxed">
        Browse available properties and plan your next stay.
      </p>
    </div>
  );
}

export default function UpcomingBookingsPage() {
  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <Sidebar />

      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          {/* Header + filter tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-bold text-[#1A1A1A]">My Bookings</h1>
              <p className="text-sm text-[#5E6470]">
                Manage your luxury stays and planned escapes.
              </p>
            </div>

            <div className="flex items-center bg-white border border-[#EDEBE6] rounded-xl p-2 gap-2 overflow-x-auto">
              {FILTER_TABS.map((tab) => {
                const isActive = tab.label === "Upcoming";
                return (
                  <Link
                    key={tab.label}
                    href={tab.href}
                    className={`shrink-0 px-5 py-1 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? "bg-[#1B2A41] text-white shadow-sm"
                        : "bg-white text-[#5E6470] border border-[#EDEBE6] hover:border-[#1B2A41] hover:text-[#1B2A41]"
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Booking detail cards */}
          {MOCK_UPCOMING.length > 0 ? (
            <div className="flex flex-col gap-6 max-w-2xl">
              {MOCK_UPCOMING.map((booking) => (
                <BookingDetailCard key={booking.id} booking={booking} />
              ))}
            </div>
          ) : (
            <EmptyState />
          )}
        </div>
      </main>
    </div>
  );
}
