"use client";

import Link from "next/link";
<<<<<<< HEAD
=======
import Sidebar from "@/src/components/layout/sidebar/sidebar";
>>>>>>> cf21964c147f6563e6fa544224f6d5c4bfa994be
import Navbar from "@/src/components/shared/Navbar";
import {
  MapPin,
  BedDouble,
  Bath,
  Users,
  Calendar,
  Clock,
  Wifi,
  Waves,
  Umbrella,
  MessageSquare,
} from "lucide-react";
import { FaPlus } from "react-icons/fa6";

import { MdLockOutline } from "react-icons/md";
import { MOCK_PROPERTIES } from "@/src/constant/property";
type FilterTab = { label: string; href: string };

const FILTER_TABS: FilterTab[] = [
  { label: "All", href: "/renter/booking" },
  { label: "Upcoming", href: "/renter/booking/upcoming" },
  { label: "Active", href: "/renter/booking/active" },
  { label: "Past", href: "/renter/booking/past" },
];

interface UpcomingBooking {
  id: string;
  propertyId: string;
  propertyName: string;
  orderNumber: string;
  checkIn: string;
  checkOut: string;
  checkInTime: string;
  checkOutTime: string;
  checkInNotice: string;
  images: string[];
  badge?: string;
  guests: string;
  guestCount: number;
  beds: number;
  baths: number;
  about: string;
  pricePerNight: number;
  cleaningFee: number;
  vat: number;
  nights: number;
  included: string[];
  host: { name: string; avatar: string };
}

const MOCK_UPCOMING: UpcomingBooking[] = [
  {
    id: "b2",
    propertyId: "4",
    propertyName: "The Horizon Penthouse",
    orderNumber: "SH17-84H2",
    checkIn: "Jun 21",
    checkOut: "Jun 26",
    checkInTime: "3:00 PM",
    checkOutTime: "11:00 AM",
    checkInNotice: "Check-in in 6 days · passcode arrives within 24hr",
    images: [
      "https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=1200&q=80",
      "https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=600&q=80",
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&q=80",
    ],
    badge: "In 6 Days",
    guests: "3 adults",
    guestCount: 3,
    beds: 2,
    baths: 2,
    about:
      "Rounded villa with a private pool perfectly located near shopping and downtown shops. Relaxed on our 3-bedroom and 2-room areas.",
    pricePerNight: 4200,
    cleaningFee: 2500,
    vat: 1390,
    nights: 4,
    included: ["Pool", "WiFi", "Beach", "Smart Lock", "Pets OK"],
    host: {
      name: "Ask Sahely AI",
      avatar: "",
    },
  },
];

const INCLUDED_ICONS: Record<string, React.ReactNode> = {
  Pool: <Waves className="w-3.5 h-3.5 text-[#5E6470]" />,
  WiFi: <Wifi className="w-3.5 h-3.5 text-[#5E6470]" />,
  Beach: <Umbrella className="w-3.5 h-3.5 text-[#5E6470]" />,
  "Smart Lock": <MdLockOutline className="w-3.5 h-3.5 text-[#5E6470]" />,
  "Pets OK": <span className="w-1.5 h-1.5 rounded-full bg-green-500" />,
};



function BookingDetailCard({ booking }: { booking: UpcomingBooking }) {
  const subtotal = booking.pricePerNight * booking.nights;
  const cleaningPlusVat = booking.cleaningFee + booking.vat;
  const total = subtotal + cleaningPlusVat;

  const property = MOCK_PROPERTIES.find((p) => p.id === booking.propertyId);

  return (
    <div className=" overflow-hidden">
      {/* Image gallery */}
      <div className="grid grid-cols-2 gap-1 " style={{ height: 260 }} >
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
          <h2 className="font-semibold text-lg uppercase tracking-wider text-black mb-2">
            About This Place
          </h2>
      
          <p className="text-[#5E6470] text-sm leading-relaxed max-w-md">{booking.about}</p>

          {/* Specs */}
          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-1.5 text-xs text-[#5E6470] border border-gray-300 shadow-sm rounded-full px-3 py-1.5">
              <BedDouble className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>{booking.beds} Beds</span>
            </div>
              <div className="flex items-center gap-1.5 text-xs text-[#5E6470] border border-gray-300 shadow-sm rounded-full px-3 py-1.5">
              <Bath className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>{booking.baths} Baths</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#5E6470] border border-gray-300 shadow-sm rounded-full px-3 py-1.5">
              <Users className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>{booking.guestCount} Guests</span>
            </div>
           
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#EDEBE6]" />

        {/* Location */}
        <div>
          <h2 className="font-bold uppercase tracking-widest text-black mb-2">
            Location
          </h2>
          {property ? (
            <>
              <div className="relative w-full h-32 rounded-xl overflow-hidden">
                <iframe
                  title="Property location map"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${
                    property.location.lng - 0.01
                  },${property.location.lat - 0.01},${
                    property.location.lng + 0.01
                  },${property.location.lat + 0.01}&layer=mapnik&marker=${
                    property.location.lat
                  },${property.location.lng}`}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <span className="absolute bottom-3 left-3 max-w-[85%] inline-flex items-center gap-1.5 bg-[#1B2A41] text-white text-xs font-medium px-3 py-1.5 rounded-full shadow-sm">
                  <MapPin className="w-3.5 h-3.5 text-[#C5A572] shrink-0" />
                  <span className="truncate">
                    {property.location.address}, {property.location.city}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-2.5 text-xs text-[#C9A04A] border border-gray-300 rounded-xl px-3 py-3 max-w-full">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{booking.checkInNotice}</span>
              </div>
            </>
          ) : (
            <p className="text-sm text-[#5E6470]">Location unavailable</p>
          )}
        </div>

        {/* Divider */}
        <div className="border-t border-[#EDEBE6]" />

        {/* Reservation */}
        <div>
          <h2 className="font-bold uppercase tracking-widest text-black mb-3">
            Reservation
          </h2>
          <div className="rounded-xl border border-[#EDEBE6] divide-y divide-[#EDEBE6] overflow-hidden bg-white">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-[#5E6470]">Order no.</span>
              <span className="text-sm font-semibold text-[#1A1A1A] tracking-wide">
                {booking.orderNumber}
              </span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-[#5E6470]">Check-in</span>
              <span className="text-sm font-semibold text-[#1A1A1A]">
                {booking.checkIn} - {booking.checkInTime}
              </span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-[#5E6470]">Check-out</span>
              <span className="text-sm font-semibold text-[#1A1A1A]">
                {booking.checkOut} - {booking.checkOutTime}
              </span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-[#5E6470]">Guests</span>
              <span className="text-sm font-semibold text-[#1A1A1A]">{booking.guests}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-[#5E6470]">Nights</span>
              <span className="text-sm font-semibold text-[#1A1A1A]">{booking.nights}</span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#EDEBE6]" />

        {/* What's included */}
        <div>
          <h2 className="font-bold uppercase tracking-widest text-black mb-3">
            What&apos;s Included
          </h2>
          <div className="flex flex-wrap gap-2">
            {booking.included.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1A1A1A]
                 px-3 py-1.5 rounded-full border border-gray-300 shadow-sm" 
              >
                {INCLUDED_ICONS[item]}
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#EDEBE6]" />

        {/* Price */}
        <div>
          <h2 className="font-bold uppercase tracking-widest text-black mb-3">
            Price
          </h2>
          <div className="flex flex-col gap-2 bg-white rounded-xl border border-[#EDEBE6] px-4 py-3">
            <div className="flex items-center justify-between text-sm py-2 px-2">
              <span className="text-[#5E6470] ">
                EGP {booking.pricePerNight.toLocaleString()} x {booking.nights}
              </span>
                      

              <span className="text-[#1A1A1A] font-medium">
                {subtotal.toLocaleString()}
              </span>
            </div>
              {/* Divider */}
        <div className="border-t border-[#EDEBE6]" />


            <div className="flex items-center justify-between text-sm py-2 px-2">
              <span className="text-[#5E6470]">Cleaning + VAT</span>
              <span className="text-[#1A1A1A] font-medium">
                {cleaningPlusVat.toLocaleString()}
              </span>
            </div>
            <div className="border-t border-[#EDEBE6]  flex items-center justify-between px-4 py-3">
              <span className="text-[#1A1A1A] font-semibold text-sm">Total paid</span>
              <span className="text-[#1A1A1A] font-bold text-sm">
                EGP {total.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#EDEBE6]" />

        {/* Host / support */}
        <div className="flex items-center justify-between bg-[#1B2A41] rounded-xl p-3.5 border border-[#EDEBE6]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#C5A572] flex items-center justify-center shrink-0">
              <FaPlus />

            </div>
            <div>
              <p className="text-sm font-semibold text-white">Ask Sahely AI</p>
              <p className="text-xs text-[#5E6470]">Questions about your stay — directions, parking, etc.</p>
            </div>
          </div>
          <button className="text-gray-300 shrink-0 hover:opacity-80 transition-opacity">
            <MessageSquare className="w-4 h-4" />
          </button>
        </div>

        {/* Cancel */}
        <button className="w-full py-2.5 rounded-full border border-[#A64A4A] text-[#A64A4A] text-sm font-semibold bg-white cursor-pointer">
          Cancel booking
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
    <main className="min-h-screen flex flex-col min-w-0 bg-[#F5F0E8]">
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
            <div className="flex flex-col gap-6 max-w-full ">
              {MOCK_UPCOMING.map((booking) => (
                <BookingDetailCard key={booking.id} booking={booking} />
              ))}
            </div>
          ) : (
            <EmptyState />
          )}
        </div>
    </main>
  );
}
