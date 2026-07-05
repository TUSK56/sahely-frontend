"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/src/components/shared/Navbar";
import {
  LockOpen,
  X,
  ChevronRight,
  MapPin,
  Calendar,
} from "lucide-react";
import { FiAlertTriangle } from "react-icons/fi";
import {
  ArrivalChecklist,
  INITIAL_CHECKLIST,
  type ChecklistItem,
} from "./components/ArrivalChecklist";
import { getBookingReview, type BookingReview } from "@/src/lib/bookingReviewsStore";
import { useRouter } from "next/navigation";
/*  Types  */
type FilterTab = "all" | "upcoming" | "active" | "past";
type BookingStatus = "active" | "upcoming" | "past";

interface GuestDetail {
  name: string;
  type: "adult" | "child" | "infant";
}

// Replace with API shape when /api/bookings/:id/stay-info is available
interface StayInfo {
  checkInTime: string;
  checkOutTime: string;
  wifiCode: string;
}

interface BookingItem {
  id: string;
  propertyName: string;
  location: string;
  checkIn: string;
  checkOut: string;
  image: string;
  status: BookingStatus;
  guests?: string;
  totalPrice?: number;
  reviewed?: boolean;
  badge?: string;
  stayInfo?: StayInfo;
  propertyId?: string;
}

/*  Mock Data  */
// Replace with API calls when endpoints are available:
//   GET /api/bookings            → list all user bookings (filter by status via query param)
//   GET /api/bookings/active     → active booking + stay information
//   GET /api/bookings/:id/checklist → arrival checklist items
const MOCK_BOOKINGS: BookingItem[] = [
  {
    id: "b1",
    propertyId: "villa-azur-hacienda",
    propertyName: "Villa Azur, Hacienda Bay",
    location: "North Coast, Alexandria",
    checkIn: "Jul 13",
    checkOut: "Aug 17, 2024",
    image:
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80",
    status: "active",
    guests: "4 Adults, 2 Kids",
    // Replace with GET /api/bookings/b1/stay-info when available
    stayInfo: {
      checkInTime: "14:00",
      checkOutTime: "11:00",
      wifiCode: "SAHELY_VILLA",
     
    },
  },
  {
    id: "b2",
    propertyName: "The Horizon Penthouse",
    location: "Still Henishr, Marsa Matrouh",
    checkIn: "Aug 05",
    checkOut: "Aug 12, 2024",
    image:
      "https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=800&q=80",
    status: "upcoming",
    badge: "In 14 Days",
  },
  {
    id: "b3",
    propertyName: "Cyan Waterfront Villa",
    location: "El Gouna, Red Sea",
    checkIn: "Sept 12",
    checkOut: "Sept 18, 2024",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    status: "upcoming",
    badge: "in 42 days",
  },
  {
    id: "b4",
    propertyName: "Marassi North Shell",
    location: "North Coast, Egypt",
    checkIn: "June 10",
    checkOut: "June 15, 2024",
    image:
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=400&q=80",
    status: "past",
    totalPrice: 22800,
    reviewed: false,
  },
  {
    id: "b5",
    propertyName: "Seashell Premium Loft",
    location: "North Coast",
    checkIn: "May 22",
    checkOut: "May 28, 2024",
    image:
      "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=400&q=80",
    status: "past",
    totalPrice: 21300,
    reviewed: true,
  },
];

const FILTER_TABS: { label: string; value: FilterTab }[] = [
  { label: "All", value: "all" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Active", value: "active" },
  { label: "Past", value: "past" },
];

/*  Active Booking Hero  */
function ActiveBookingCard({ booking }: { booking: BookingItem }) {
  const router = useRouter();
  return (
    <div
      className="relative rounded-2xl overflow-hidden w-full"
      style={{ minHeight: 260 }}
    >
      <img
        src={booking.image}
        alt={booking.propertyName}
        className="absolute inset-0 w-full h-full object-cover"
      />
      {/* Dark gradient overlay from bottom */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A41] via-[#1B2A41]/50 to-transparent" />

      {/* Content anchored to bottom */}
      <div
        className="relative flex flex-col justify-end px-5 py-5 sm:px-6 sm:py-6"
        style={{ minHeight: 260 }}
      >
        <h2 className="text-white font-bold text-xl sm:text-2xl mb-1 leading-tight drop-shadow">
          {booking.propertyName}
        </h2>
  <div className="flex items-center gap-2 text-xs sm:text-sm mb-5">
  <div className="flex items-center gap-1.5 text-white/70">
    <MapPin className="w-3.5 h-3.5 shrink-0" />
    <span>{booking.location}</span>
  </div>

  <span className="text-white/40">•</span>

  <span className="text-white/55">
    {booking.checkIn} – {booking.checkOut}
  </span>
</div>
        {/* Action row */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button className="flex items-center gap-2 bg-white backdrop-blur-sm border border-white/30
           text-black text-xs font-semibold px-5 py-1.5 rounded-full hover:bg-white/25 active:bg-white/30 transition-colors">
            <LockOpen className="w-3.5 h-3.5 text-black" />
            Unlock Door
          </button>
          <button className="flex items-center gap-2 bg-white/5 backdrop-blur-xs border border-white/30 text-white text-xs
           font-semibold px-4 py-1.5 rounded-xl hover:bg-white/25 active:bg-white/30 transition-colors">
            Concierge Request
          </button>
          <button
                className="flex  items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#C11F1F] cursor-pointer"
          onClick={() => router.push("/renter/support")}>
            <FiAlertTriangle className="w-3.5 h-3.5 font-bold" />
             SOS
          </button>
          <Link
            href="/renter/booking/active"
            className="ml-auto flex items-center gap-0.5 text-white/80 hover:text-white text-xs font-semibold transition-colors"
          >
            View Details
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/*  Upcoming Booking Card  */
function UpcomingBookingCard({ booking }: { booking: BookingItem }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-[#EDEBE6] shadow-sm flex hover:shadow-md transition-shadow group">
      {/*  image */}
      <div className="relative w-40 sm:w-40 shrink-0 overflow-hidden" style={{ minHeight: 180 }}>
        <img
          src={booking.image}
          alt={booking.propertyName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      
      </div>

      <div className="flex flex-col p-3 sm:p-4 flex-1 min-w-0">
        <div className="flex justify-between gap-1.5 mb-0.5">
        
          <p className="font-semibold text-[#1A1A1A] text-sm leading-tight truncate">
            {booking.propertyName}
          </p>
            {booking.badge && (
            <span className="bg-blue-50  text-[10px] font-bold px-3 py-1.5 rounded-full  shrink-0">
              {booking.badge}
            </span>
          )}
        </div>
        <p className="text-[#5E6470] text-xs flex items-center gap-1 mb-1.5">
          <MapPin className="w-3 h-3 shrink-0" />
          {booking.location}
        </p>
        <span className="text-[#C5A572] text-xs font-medium">{booking.checkIn} – {booking.checkOut}</span>

        <div className="mt-auto pt-2.5 border-t border-gray-50 flex items-center justify-between">
          <div className="flex items-center -space-x-1.5">
            <div className="w-6 h-6 rounded-full bg-[#D4C5A9] border-2 border-white" />
            <div className="w-6 h-6 rounded-full bg-[#B8935A] border-2 border-white" />
          </div>
          <Link
            href="/renter/booking/upcoming"
            className="text-black text-xs font-semibold cursor-pointer flex items-center gap-0.5 transition-colors"
          >
            Manage Booking
            <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/*  Past Stays Table  */
function PastStaysTable({ bookings }: { bookings: BookingItem[] }) {
  const [reviews, setReviews] = useState<Record<string, BookingReview | undefined>>(() => {
    const seeded: Record<string, BookingReview | undefined> = {};
    bookings.forEach((b) => {
      if (b.reviewed) seeded[b.id] = { rating: 5, comment: "", reviewedAt: "" };
    });
    return seeded;
  });

  useEffect(() => {
    const loadReviews = () => {
      const map: Record<string, BookingReview | undefined> = {};
      bookings.forEach((b) => {
        map[b.id] = getBookingReview(b.id);
      });
      setReviews(map);
    };
    loadReviews();
    window.addEventListener("booking-review-updated", loadReviews);
    return () => window.removeEventListener("booking-review-updated", loadReviews);
  }, [bookings]);

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm overflow-hidden">

      {/* Mobile: card list */}
      <div className="md:hidden divide-y divide-gray-50">
        {bookings.map((booking) => (
          <div key={booking.id} className="flex gap-3 p-4">
            <div className="w-14 h-14 shrink-0 overflow-hidden rounded-xl border border-gray-100">
              <img src={booking.image} alt={booking.propertyName} className="h-full w-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-semibold text-[#1A1A1A]">{booking.propertyName}</p>
              <p className="truncate text-xs text-[#9CA3AF] mb-1">{booking.location}</p>
              <span className="text-xs text-[#5E6470]">{booking.checkIn} – {booking.checkOut}</span>
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm font-semibold text-[#1A1A1A]">
                  ${booking.totalPrice?.toLocaleString()}.00
                </span>
                <div className="flex gap-3">
                  <Link
                    href={`/renter/booking/review?id=${booking.id}`}
                    className="text-xs font-semibold text-[#C5A572]"
                  >
                    {reviews[booking.id] ? "Edit Review" : "Write a Review"}
                  </Link>
                  <Link href={`/renter/booking/past?id=${booking.id}`} className="text-xs font-semibold text-[#1A1A1A]">View Receipt</Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full table-fixed">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="w-2/5 px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">Property</th>
              <th className="w-1/5 px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">Stay Dates</th>
              <th className="w-1/5 px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">Total Paid</th>
              <th className="w-1/5 px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking, i) => (
              <tr
                key={booking.id}
                className={`border-b border-gray-100 transition-colors hover:bg-[#FAFAF8] ${i % 2 === 1 ? "bg-gray-50/40" : ""}`}
              >
                <td className="w-2/5 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 shrink-0 overflow-hidden rounded-xl border border-gray-100">
                      <img src={booking.image} alt={booking.propertyName} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1A1A1A]">{booking.propertyName}</p>
                      <p className="truncate text-xs text-[#9CA3AF]">{booking.location}</p>
                    </div>
                  </div>
                </td>
                <td className="w-1/5 px-5 py-4">
                  <span className="text-sm text-[#5E6470]">{booking.checkIn} – {booking.checkOut}</span>
                </td>
                <td className="w-1/5 px-5 py-4">
                  <span className="text-sm font-semibold text-[#1A1A1A]">${booking.totalPrice?.toLocaleString()}.00</span>
                </td>
                <td className="w-2/5 px-5 py-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link
                      href={`/renter/booking/review?id=${booking.id}`}
                      className="whitespace-nowrap text-xs font-semibold text-[#C5A572] hover:underline transition-colors"
                    >
                      {reviews[booking.id] ? "Edit Review" : "Write a Review"}
                    </Link>
                    <Link
                      href="/renter/success"
                      className="whitespace-nowrap text-xs font-semibold text-[#1A1A1A] hover:underline transition-colors"
                    >
                      View Receipt
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-gray-50 flex justify-center">
        <Link
          href="/renter/booking/past"
          className="text-sm text-[#5E6470] font-medium hover:text-[#1A1A1A] flex items-center gap-1 transition-colors"
        >
          Show All History
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

/*  Stay Information Panel  */
function StayInfoPanel({
  booking,
  onClose,
}: {
  booking: BookingItem;
  onClose: () => void;
}) {
  const info = booking.stayInfo;

  return (
    <div className="bg-[#1B2A41] rounded-2xl p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[#C9A04A] font-bold text-xl tracking-wide">Stay Information</h2>
        <button onClick={onClose} className="text-white/40 hover:text-white/70 transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Check-in / Check-out */}
      <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-white/10">
        <div>
          <p className="text-white/50 text-[10px] uppercase tracking-widest mb-1">Check In</p>
          <p className="text-white font-semibold text-lg leading-none">{info?.checkInTime ?? "—"}</p>
          <p className="text-white/40 text-xs mt-0.5">{booking.checkIn}</p>
        </div>
        <div>
          <p className="text-white/50 text-[10px] uppercase tracking-widest mb-1">Check-Out</p>
          <p className="text-white font-semibold text-lg leading-none">{info?.checkOutTime ?? "—"}</p>
          <p className="text-white/40 text-xs mt-0.5">{booking.checkOut}</p>
        </div>
      </div>

      {/* Guests + Wifi */}
      <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-white/10">
        <div>
          <p className="text-white/50 text-[10px] uppercase tracking-widest mb-1">Guests</p>
        
          {booking.guests && (
            <p className="text-white font-semibold text-md leading-none">{booking.guests}</p>
          )}
        </div>
        <div>
          <p className="text-white/50 text-[10px] uppercase tracking-widest mb-1">Wifi Code</p>
          <p className="text-[#C5A572] font-bold text-sm tracking-wider">
            {info?.wifiCode ?? "—"}
          </p>
        </div>
      </div>

   

      {/* Early checkout */}
      <div className="flex items-center justify-between">
        <span className="text-white/60 text-xs">Need an early checkout?</span>
        <button className="text-[#C5A572] text-xs font-semibold underline transition-colors cursor-pointer">
          Request
        </button>
      </div>
    </div>
  );
}

/*  Empty State  */
function EmptyState({ filter }: { filter: FilterTab }) {
  const messages: Record<FilterTab, { title: string; sub: string }> = {
    all: {
      title: "No bookings yet",
      sub: "Start exploring properties to book your next coastal getaway.",
    },
    upcoming: {
      title: "No upcoming bookings",
      sub: "Browse available properties and plan your next stay.",
    },
    active: {
      title: "No active stay",
      sub: "You don't have any active bookings right now.",
    },
    past: {
      title: "No past stays yet",
      sub: "Your completed stays will appear here.",
    },
  };
  const { title, sub } = messages[filter];

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="w-16 h-16 rounded-full bg-[#F5F3EF] flex items-center justify-center mb-4">
        <Calendar className="w-8 h-8 text-[#C5A572]" />
      </div>
      <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">{title}</h3>
      <p className="text-[#5E6470] text-sm max-w-xs leading-relaxed">{sub}</p>
    </div>
  );
}

/*  Page  */
export default function BookingsPage() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [showStayInfo, setShowStayInfo] = useState(true);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(INITIAL_CHECKLIST);

  /* Derived data */
  const activeBooking = MOCK_BOOKINGS.find((b) => b.status === "active");
  const upcomingBookings = MOCK_BOOKINGS.filter((b) => b.status === "upcoming");
  const pastBookings = MOCK_BOOKINGS.filter((b) => b.status === "past");

  const showActive =
    (activeFilter === "all" || activeFilter === "active") && !!activeBooking;
  const showUpcoming =
    (activeFilter === "all" || activeFilter === "upcoming") &&
    upcomingBookings.length > 0;
  const showPast =
    (activeFilter === "all" || activeFilter === "past") &&
    pastBookings.length > 0;
  const isEmpty = !showActive && !showUpcoming && !showPast;

  const toggleChecklist = (id: number) =>
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">

      <main className="flex-1 flex flex-col bg-bg-[#F5F0E8] min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          {/* ── Page header + filter tabs ── */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold text-[#1A1A1A]">My Bookings</h1>
            <p className="text-sm text-[#5E6470]">
              Manage your luxury stays and planned escapes.
              </p>
</div>

            {/* Filter pills */}
            <div className="flex items-center bg-white border border-[#EDEBE6] rounded-xl p-2 gap-2 overflow-x-auto ">
              {FILTER_TABS.map((tab) => (
              <button
  key={tab.value}
  onClick={() => {
    router.push(`/renter/booking/${tab.value}`);
  }}
  className={`shrink-0 px-5 py-1 cursor-pointer rounded-xl text-sm font-medium transition-all ${
    activeFilter === tab.value
      ? "bg-[#1B2A41] text-white shadow-sm"
      : "bg-white text-[#5E6470] border border-[#EDEBE6] hover:border-[#1B2A41] hover:text-[#1B2A41]"
  }`}
>
  {tab.label}
</button>
              ))}
            </div>
          </div>

          {/* ──  main content + right panels ── */}
          <div className="flex flex-col gap-5">
            {/* ──  bookings list ── */}
            <div className="flex flex-col gap-6 w-full">
              {/* Active booking hero */}
              {showActive && activeBooking && (
                <ActiveBookingCard booking={activeBooking} />
              )}

              {/* Upcoming retreats */}
              {showUpcoming && (
                <section>
                  <h2 className="text-[#1A1A1A] font-bold text-[15px] mb-3">
                    Upcoming Retreats
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {upcomingBookings.map((b) => (
                      <UpcomingBookingCard key={b.id} booking={b} />
                    ))}
                  </div>
                </section>
              )}

              {/* Past stays */}
              {showPast && (
                <section>
                  <h2 className="text-[#1A1A1A] font-bold text-[15px] mb-3">
                    Past Stays
                  </h2>
                  <PastStaysTable bookings={pastBookings} />
                </section>
              )}

              {/* Empty state */}
              {isEmpty && <EmptyState filter={activeFilter} />}
            </div>

            {/* ── RIGHT: stay info + checklist panels ── */}
            <div className="w-full flex flex-col gap-4">
              {showStayInfo && activeBooking && (
                <StayInfoPanel booking={activeBooking} onClose={() => setShowStayInfo(false)} />
              )}
              <ArrivalChecklist items={checklist} onToggle={toggleChecklist} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
