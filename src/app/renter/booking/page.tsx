"use client";

import { useState } from "react";
import Sidebar from "@/src/components/layout/sidebar/Sidebar";
import Navbar from "@/src/components/shared/Navbar";
import {
  LockOpen,
  Phone,
  X,
  ChevronRight,
  Check,
  Users,
  Star,
  FileText,
  MapPin,
  Calendar,
} from "lucide-react";

/*  Types  */
type FilterTab = "all" | "upcoming" | "active" | "past";
type BookingStatus = "active" | "upcoming" | "past";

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
  badge?: string;
}

interface ChecklistItem {
  id: number;
  label: string;
  checked: boolean;
}

/*  Mock Data  */
// Replace with API calls when endpoints are available:
//   GET /api/bookings            → list all user bookings (filter by status via query param)
//   GET /api/bookings/active     → active booking + stay information
//   GET /api/bookings/:id/checklist → arrival checklist items
const MOCK_BOOKINGS: BookingItem[] = [
  {
    id: "b1",
    propertyName: "Villa Azur, Hacienda Bay",
    location: "North Coast, Alexandria",
    checkIn: "Jul 13",
    checkOut: "Aug 17, 2024",
    image:
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80",
    status: "active",
    guests: "6 Adults, 2 Kids",
  },
  {
    id: "b2",
    propertyName: "The Horizon Penthouse",
    location: "Marassi",
    checkIn: "Aug 10",
    checkOut: "Aug 12, 2024",
    image:
      "https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=800&q=80",
    status: "upcoming",
    badge: "Next Now",
  },
  {
    id: "b3",
    propertyName: "Cyan Waterfront Villa",
    location: "Almaza Bay",
    checkIn: "Aug 13",
    checkOut: "Apr 13",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    status: "upcoming",
    badge: "1hr Stay",
  },
  {
    id: "b4",
    propertyName: "Hassan North Sinai",
    location: "North Sinai",
    checkIn: "Jun 9",
    checkOut: "June 11, 2024",
    image:
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=400&q=80",
    status: "past",
    totalPrice: 3250,
  },
  {
    id: "b5",
    propertyName: "Disabled Premium Loft",
    location: "Marassi",
    checkIn: "May 12",
    checkOut: "Mar 28, 2024",
    image:
      "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=400&q=80",
    status: "past",
    totalPrice: 2660,
  },
];

const INITIAL_CHECKLIST: ChecklistItem[] = [
  { id: 1, label: "Digital Key Activated", checked: true },
  { id: 2, label: "Security Deposit Verified", checked: true },
  { id: 3, label: "Agreed to House Rules", checked: false },
  { id: 4, label: "Confirm your Selection...", checked: false },
];

const FILTER_TABS: { label: string; value: FilterTab }[] = [
  { label: "All", value: "all" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Active", value: "active" },
  { label: "Past", value: "past" },
];

/*  Active Booking Hero  */
function ActiveBookingCard({ booking }: { booking: BookingItem }) {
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
        <p className="text-white/70 text-xs sm:text-sm flex items-center gap-1.5 mb-1">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          {booking.location}
        </p>
        <p className="text-white/55 text-xs flex items-center gap-1.5 mb-5">
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          {booking.checkIn} – {booking.checkOut}
        </p>

        {/* Action row */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button className="flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/30 text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-white/25 active:bg-white/30 transition-colors">
            <LockOpen className="w-3.5 h-3.5" />
            Unlock Door
          </button>
          <button className="flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/30 text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-white/25 active:bg-white/30 transition-colors">
            <Phone className="w-3.5 h-3.5" />
            Concierge Request
          </button>
          <span className="bg-red-500 text-white text-xs font-bold px-4 py-2 rounded-full flex items-center gap-1 shadow-md">
            ★ 506
          </span>
        </div>
      </div>
    </div>
  );
}

/*  Upcoming Booking Card  */
function UpcomingBookingCard({ booking }: { booking: BookingItem }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-[#EDEBE6] shadow-sm flex hover:shadow-md transition-shadow group">
      {/* Left image */}
      <div className="relative w-28 sm:w-32 shrink-0 overflow-hidden" style={{ minHeight: 110 }}>
        <img
          src={booking.image}
          alt={booking.propertyName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {booking.badge && (
          <span className="absolute top-2 left-2 bg-[#1B2A41] text-white text-[9px] font-bold px-2.5 py-0.5 rounded-full tracking-wider whitespace-nowrap">
            {booking.badge}
          </span>
        )}
      </div>

      {/* Right body */}
      <div className="flex flex-col p-3 sm:p-4 flex-1 min-w-0">
        <p className="font-semibold text-[#1A1A1A] text-sm leading-tight mb-0.5 truncate">
          {booking.propertyName}
        </p>
        <p className="text-[#5E6470] text-xs flex items-center gap-1 mb-1.5">
          <MapPin className="w-3 h-3 shrink-0" />
          {booking.location}
        </p>
        <p className="text-[#5E6470] text-xs">{booking.checkIn} – {booking.checkOut}</p>

        <div className="mt-auto pt-3 border-t border-gray-50">
          <button className="text-[#C5A572] text-xs font-semibold hover:underline flex items-center gap-0.5 transition-colors">
            Manage Booking
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

/*  Past Stays Table  */
function PastStaysTable({ bookings }: { bookings: BookingItem[] }) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px]">
          <thead>
            <tr className="border-b border-gray-50">
              <th className="px-5 py-3 text-left text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">
                Property
              </th>
              <th className="px-5 py-3 text-left text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">
                Date Dates
              </th>
              <th className="px-5 py-3 text-left text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">
                Total
              </th>
              <th className="px-5 py-3 text-left text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking, i) => (
              <tr
                key={booking.id}
                className={`border-b border-gray-50 last:border-0 hover:bg-[#FAFAF8] transition-colors ${
                  i % 2 === 1 ? "bg-gray-50/40" : ""
                }`}
              >
                {/* Property */}
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-gray-100">
                      <img
                        src={booking.image}
                        alt={booking.propertyName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-sm font-semibold text-[#1A1A1A] leading-tight">
                      {booking.propertyName}
                    </span>
                  </div>
                </td>
                {/* Dates */}
                <td className="px-5 py-3.5">
                  <span className="text-sm text-[#5E6470]">
                    {booking.checkIn} – {booking.checkOut}
                  </span>
                </td>
                {/* Total */}
                <td className="px-5 py-3.5">
                  <span className="text-sm font-semibold text-[#1A1A1A]">
                    EGP {booking.totalPrice?.toLocaleString()}.00
                  </span>
                </td>
                {/* Actions */}
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button className="flex items-center gap-1.5 text-xs font-semibold text-[#C5A572] border border-[#C5A572]/40 px-3 py-1.5 rounded-lg hover:bg-[#C5A572]/10 active:bg-[#C5A572]/20 transition-colors whitespace-nowrap">
                      <Star className="w-3 h-3" />
                      Write Review
                    </button>
                    <button className="flex items-center gap-1.5 text-xs font-semibold text-[#5E6470] border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors whitespace-nowrap">
                      <FileText className="w-3 h-3" />
                      View Invoice
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-gray-50 flex justify-center">
        <button className="text-sm text-[#5E6470] font-medium hover:text-[#1A1A1A] flex items-center gap-1 transition-colors">
          View All History
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

/*  Stay Information Panel  */
function StayInfoPanel({ onClose }: { onClose: () => void }) {
  return (
    <div className="bg-[#1B2A41] rounded-2xl p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-bold text-sm tracking-wide">Stay Information</h3>
        <button
          onClick={onClose}
          className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 active:bg-white/30 transition-colors"
          aria-label="Dismiss stay information"
        >
          <X className="w-3.5 h-3.5 text-white/60" />
        </button>
      </div>

      {/* Check-in / Check-out */}
      <div className="flex gap-8 mb-4 pb-4 border-b border-white/10">
        <div>
          <p className="text-white/50 text-[10px] uppercase tracking-widest mb-1">
            Check-In
          </p>
          <p className="text-white font-bold text-xl leading-none">16:00 PM</p>
        </div>
        <div>
          <p className="text-white/50 text-[10px] uppercase tracking-widest mb-1">
            Check-Out
          </p>
          <p className="text-white font-bold text-xl leading-none">11:00 AM</p>
        </div>
      </div>

      {/* Guests */}
      <div className="flex items-center gap-2 mb-4">
        <Users className="w-4 h-4 text-white/40 shrink-0" />
        <span className="text-white/70 text-xs">6 Adults, 2 Kids</span>
      </div>

      {/* Property name */}
      <div className="mb-5">
        <p className="text-white/50 text-[10px] uppercase tracking-widest mb-1">
          Property
        </p>
        <p className="text-[#C5A572] font-bold text-base tracking-wider">
          SANDY VILLA
        </p>
      </div>

      {/* CTA */}
      <button className="w-full bg-[#C5A572] text-[#1B2A41] font-bold text-xs py-2.5 rounded-xl hover:bg-[#B8935A] active:bg-[#A07840] transition-colors">
        Booking ref: Reserved?
      </button>
    </div>
  );
}

/*  Arrival Checklist  */
function ArrivalChecklist({
  items,
  onToggle,
}: {
  items: ChecklistItem[];
  onToggle: (id: number) => void;
}) {
  const checkedCount = items.filter((i) => i.checked).length;
  const progressPercent = items.length > 0 ? (checkedCount / items.length) * 100 : 0;

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[#1A1A1A] font-bold text-sm">Arrival Checklist</h3>
        <button className="text-[#C5A572] text-xs font-semibold hover:underline transition-colors">
          View All
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-4">
        <div
          className="h-full bg-[#C5A572] rounded-full transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Checklist items */}
      <div className="flex flex-col gap-3">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onToggle(item.id)}
            className="flex items-center gap-3 text-left group w-full"
          >
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                item.checked
                  ? "bg-[#C5A572]"
                  : "border-2 border-gray-200 group-hover:border-[#C5A572]/60"
              }`}
            >
              {item.checked && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
            </div>
            <span
              className={`text-sm transition-colors leading-snug ${
                item.checked ? "text-[#9CA3AF]" : "text-[#1A1A1A]"
              }`}
            >
              {item.label}
            </span>
          </button>
        ))}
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
    <div className="min-h-screen flex bg-[#FAFAF8]">
      <Sidebar />

      <main className="flex-1 flex flex-col bg-[#FAFAF8] min-w-0">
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
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:pb-0">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => setActiveFilter(tab.value)}
                  className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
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

          {/* ── Two-column layout: main content + right panels ── */}
          <div className="flex flex-col gap-5">
            {/* ── LEFT: bookings list ── */}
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
              {showStayInfo && (
                <StayInfoPanel onClose={() => setShowStayInfo(false)} />
              )}
              <ArrivalChecklist items={checklist} onToggle={toggleChecklist} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
