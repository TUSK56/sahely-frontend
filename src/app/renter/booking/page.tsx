"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import {
  LockOpen,
  X,
  ChevronRight,
  MapPin,
  Calendar,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { FiAlertTriangle } from "react-icons/fi";
import { ArrivalChecklistSection } from "./components/ArrivalChecklistSection";
import { USE_MOCK_CHECKLIST } from "./data/checklist";
import {
  getBookingReview,
  type BookingReview,
} from "@/src/lib/bookingReviewsStore";
import {
  getMyBookings,
  getBookingReceipt,
  getBookingById,
  type BookingItemResponse,
  type BookingDetailResponse,
} from "@/src/app/renter/booking/bookingService";
import { classifyBookings } from "@/src/features/bookings/classifyBookings";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";

type FilterTab = "all" | "upcoming" | "active" | "past";

type ActiveBookingDetail = BookingDetailResponse["data"];

const FILTER_TABS: { label: string; value: FilterTab }[] = [
  { label: "All", value: "all" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Active", value: "active" },
  { label: "Past", value: "past" },
];

interface ActiveBookingCardProps {
  booking: BookingItemResponse;
}

function ActiveBookingCard({ booking }: ActiveBookingCardProps) {
  const router = useRouter();
  const { basePath, supportPath } = useRoleBasePath();
  const image =
    booking.propertyImage ||
    "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80";
  const location = booking.location || "North Coast, Egypt";

  const checkInDate = new Date(booking.checkIn);
  const checkOutDate = new Date(booking.checkOut);
  const checkInLabel = checkInDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const checkOutLabel = checkOutDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div
      className="relative rounded-2xl overflow-hidden w-full"
      style={{ minHeight: 260 }}
    >
      <img
        src={image}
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
            <span>{location}</span>
          </div>
          <span className="text-white/40">•</span>
          <span className="text-white/55">
            {checkInLabel} – {checkOutLabel}
          </span>
        </div>
        {/* Action row */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => router.push(`${basePath}/booking/codeLocked`)}
            className="flex items-center gap-2 bg-white backdrop-blur-sm border border-white/30 text-black text-xs font-semibold px-5 py-1.5 rounded-full hover:bg-white/25 active:bg-white/30 transition-colors"
          >
            <LockOpen className="w-3.5 h-3.5 text-black" />
            Unlock Door
          </button>
          <button className="flex items-center gap-2 bg-white/5 backdrop-blur-xs border border-white/30 text-white text-xs font-semibold px-4 py-1.5 rounded-xl hover:bg-white/25 active:bg-white/30 transition-colors">
            Concierge Request
          </button>
       <button
  type="button"
  onClick={() => router.push(supportPath)}
  className="
    inline-flex h-9 items-center justify-center gap-1
    rounded-xl bg-[#DC2626]
    px-5
    text-sm font-semibold tracking-wide text-white
    transition-all duration-200
    hover:bg-[#C11F1F]
    hover:shadow-[0_6px_16px_rgba(220,38,38,0.35)]
    active:scale-[0.98]
    cursor-pointer
  "
>
  <FiAlertTriangle className="h-4.5 w-4.5 shrink-0" />
  <span className="leading-none">SOS</span>
</button>
          <Link
            href={`${basePath}/booking/active?id=${booking.id}`}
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

interface UpcomingBookingCardProps {
  booking: BookingItemResponse;
}

function UpcomingBookingCard({ booking }: UpcomingBookingCardProps) {
  const { basePath } = useRoleBasePath();
  const image =
    booking.propertyImage ||
    "https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=800&q=80";
  const location = booking.location || "North Coast, Egypt";

  const checkInDate = new Date(booking.checkIn);
  const checkOutDate = new Date(booking.checkOut);
  const checkInLabel = checkInDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const checkOutLabel = checkOutDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const diffTime = Math.abs(checkInDate.getTime() - Date.now());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const badge = `In ${diffDays} Days`;

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-[#EDEBE6] shadow-sm flex hover:shadow-md transition-shadow group">
      <div
        className="relative w-40 sm:w-40 shrink-0 overflow-hidden"
        style={{ minHeight: 180 }}
      >
        <img
          src={image}
          alt={booking.propertyName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      <div className="flex flex-col p-3 sm:p-4 flex-1 min-w-0">
        <div className="flex justify-between gap-1.5 mb-0.5">
          <p className="font-semibold text-[#1A1A1A] text-sm leading-tight truncate">
            {booking.propertyName}
          </p>
          <span className="bg-blue-50 text-[10px] font-bold px-3 py-1.5 rounded-full shrink-0">
            {badge}
          </span>
        </div>
        <p className="text-[#5E6470] text-xs flex items-center gap-1 mb-1.5">
          <MapPin className="w-3 h-3 shrink-0" />
          {location}
        </p>
        <span className="text-[#C5A572] text-xs font-medium">
          {checkInLabel} – {checkOutLabel}
        </span>

        <div className="mt-auto pt-2.5 border-t border-gray-50 flex items-center justify-between">
          <div className="flex items-center -space-x-1.5">
            <div className="w-6 h-6 rounded-full bg-[#D4C5A9] border-2 border-white" />
            <div className="w-6 h-6 rounded-full bg-[#B8935A] border-2 border-white" />
          </div>
          <Link
            href={`${basePath}/booking/upcoming`}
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

interface PastStaysTableProps {
  bookings: BookingItemResponse[];
}

function PastStaysTable({ bookings }: PastStaysTableProps) {
  const { basePath } = useRoleBasePath();
  const [reviews, setReviews] = useState<
    Record<string, BookingReview | undefined>
  >({});
  const [selectedReceipt, setSelectedReceipt] = useState<any | null>(null);
  const [loadingReceiptId, setLoadingReceiptId] = useState<string | null>(null);

  useEffect(() => {
    const loadReviews = () => {
      const map: Record<string, BookingReview | undefined> = {};
      bookings.forEach((b) => {
        map[b.id] = getBookingReview(b.id);
      });
      setReviews(map);
    };
    loadReviews();
  }, [bookings]);

  const handleViewReceipt = async (id: string) => {
    setLoadingReceiptId(id);
    try {
      const response = await getBookingReceipt(id);
      if (response.success) {
        setSelectedReceipt(response.data);
      }
    } catch (err) {
      alert("Failed to load receipt from backend API.");
    } finally {
      setLoadingReceiptId(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm overflow-hidden">
      {/* Mobile: card list */}
      <div className="md:hidden divide-y divide-gray-50">
        {bookings.map((booking) => {
          const image =
            booking.propertyImage ||
            "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=400&q=80";
          const location = booking.location || "North Coast, Egypt";
          const checkInLabel = new Date(booking.checkIn).toLocaleDateString(
            "en-US",
            { month: "short", day: "numeric" },
          );
          const checkOutLabel = new Date(booking.checkOut).toLocaleDateString(
            "en-US",
            { month: "short", day: "numeric" },
          );

          return (
            <div key={booking.id} className="flex gap-3 p-4">
              <div className="w-14 h-14 shrink-0 overflow-hidden rounded-xl border border-gray-100">
                <img
                  src={image}
                  alt={booking.propertyName}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-semibold text-[#1A1A1A]">
                  {booking.propertyName}
                </p>
                <p className="truncate text-xs text-[#9CA3AF] mb-1">
                  {location}
                </p>
                <span className="text-xs text-[#5E6470]">
                  {checkInLabel} – {checkOutLabel}
                </span>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm font-semibold text-[#1A1A1A]">
                    {booking.currency} {(booking.totalPrice ?? 0).toLocaleString()}
                  </span>
                  <div className="flex gap-3">
                    <Link
                      href={`${basePath}/booking/review?id=${booking.id}`}
                      className="text-xs font-semibold text-[#C5A572]"
                    >
                      {reviews[booking.id] ? "Edit Review" : "Write a Review"}
                    </Link>
                    <button
                      onClick={() => handleViewReceipt(booking.id)}
                      disabled={loadingReceiptId === booking.id}
                      className="text-xs font-semibold text-[#1A1A1A] hover:underline"
                    >
                      {loadingReceiptId === booking.id
                        ? "Loading..."
                        : "View Receipt"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop: table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full table-fixed">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="w-2/5 px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">
                Property
              </th>
              <th className="w-1/5 px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">
                Stay Dates
              </th>
              <th className="w-1/5 px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">
                Total Paid
              </th>
              <th className="w-1/5 px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking, i) => {
              const image =
                booking.propertyImage ||
                "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=400&q=80";
              const location = booking.location || "North Coast, Egypt";
              const checkInLabel = new Date(
                booking.checkIn,
              ).toLocaleDateString("en-US", { month: "short", day: "numeric" });
              const checkOutLabel = new Date(
                booking.checkOut,
              ).toLocaleDateString("en-US", { month: "short", day: "numeric" });

              return (
                <tr
                  key={booking.id}
                  className={`border-b border-gray-100 transition-colors hover:bg-[#FAFAF8] ${i % 2 === 1 ? "bg-gray-50/40" : ""}`}
                >
                  <td className="w-2/5 px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 shrink-0 overflow-hidden rounded-xl border border-gray-100">
                        <img
                          src={image}
                          alt={booking.propertyName}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#1A1A1A]">
                          {booking.propertyName}
                        </p>
                        <p className="truncate text-xs text-[#9CA3AF]">
                          {location}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="w-1/5 px-5 py-4">
                    <span className="text-sm text-[#5E6470]">
                      {checkInLabel} – {checkOutLabel}
                    </span>
                  </td>
                  <td className="w-1/5 px-5 py-4">
                    <span className="text-sm font-semibold text-[#1A1A1A]">
                      {booking.currency} {(booking.totalPrice ?? 0).toLocaleString()}
                    </span>
                  </td>
                  <td className="w-2/5 px-5 py-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        href={`${basePath}/booking/review?id=${booking.id}`}
                        className="whitespace-nowrap text-xs font-semibold text-[#C5A572] hover:underline transition-colors"
                      >
                        {reviews[booking.id] ? "Edit Review" : "Write a Review"}
                      </Link>
                      <button
                        onClick={() => handleViewReceipt(booking.id)}
                        disabled={loadingReceiptId === booking.id}
                        className="whitespace-nowrap text-xs font-semibold text-[#1A1A1A] hover:underline cursor-pointer"
                      >
                        {loadingReceiptId === booking.id
                          ? "Loading..."
                          : "View Receipt"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Receipt Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl border border-gray-100">
            <div className="flex items-center justify-between mb-4 border-b pb-3">
              <h3 className="text-lg font-bold text-[#1B2A41]">
                Booking Receipt
              </h3>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5E6470]">Property</span>
                <span className="font-semibold">
                  {selectedReceipt.property_name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E6470]">Guest</span>
                <span className="font-semibold">
                  {selectedReceipt.guest_name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E6470]">Reference</span>
                <span className="font-semibold">
                  {selectedReceipt.booking_ref}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E6470]">Check-In</span>
                <span className="font-semibold">
                  {new Date(selectedReceipt.check_in).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E6470]">Check-Out</span>
                <span className="font-semibold">
                  {new Date(selectedReceipt.check_out).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E6470]">Method</span>
                <span className="font-semibold capitalize">
                  {selectedReceipt.payment_method}
                </span>
              </div>
              <div className="border-t pt-2 my-2"></div>
              <div className="flex justify-between">
                <span className="text-[#5E6470]">Subtotal</span>
                <span>
                  {selectedReceipt.currency}{" "}
                  {(selectedReceipt.subtotal ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E6470]">Service Fee</span>
                <span>
                  {selectedReceipt.currency}{" "}
                  {(selectedReceipt.service_fee ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E6470]">VAT (14%)</span>
                <span>
                  {selectedReceipt.currency}{" "}
                  {(selectedReceipt.vat ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="border-t pt-2 flex justify-between font-bold text-[#1B2A41]">
                <span>Total Paid</span>
                <span>
                  {selectedReceipt.currency}{" "}
                  {(selectedReceipt.total ?? 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface StayInfoPanelProps {
  booking: BookingItemResponse;
  detail: ActiveBookingDetail | null;
  detailLoading: boolean;
  onClose: () => void;
}

function StayInfoPanel({
  booking,
  detail,
  detailLoading,
  onClose,
}: StayInfoPanelProps) {
  const checkInDate = new Date(booking.checkIn);
  const checkOutDate = new Date(booking.checkOut);
  const checkInLabel = checkInDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const checkOutLabel = checkOutDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  const checkInTime = detailLoading
    ? "Loading..."
    : detail?.checkInTime || "—";
  const checkOutTime = detailLoading
    ? "Loading..."
    : detail?.checkOutTime || "—";
  const wifiCode = detailLoading
    ? "Loading..."
    : detail?.wifiCode || "Not available";

  return (
    <div className="bg-[#1B2A41] rounded-2xl p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[#C9A04A] font-bold text-xl tracking-wide">
          Stay Information
        </h2>
        <button
          onClick={onClose}
          className="text-white/40 hover:text-white/70 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Check-in / Check-out */}
      <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-white/10">
        <div>
          <p className="text-white/50 text-[10px] uppercase tracking-widest mb-1">
            Check In
          </p>
          <p className="text-white font-semibold text-lg leading-none">
            {checkInTime}
          </p>
        </div>
        <div>
          <p className="text-white/50 text-[10px] uppercase tracking-widest mb-1">
            Check-Out
          </p>
          <p className="text-white font-semibold text-lg leading-none">
            {checkOutTime}
          </p>
        </div>
      </div>

      {/* Guests + Wifi */}
      <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-white/10">
        <div>
          <p className="text-white/50 text-[10px] uppercase tracking-widest mb-1">
            Guests
          </p>
          <p className="text-white font-semibold text-md leading-none">
            {booking.numberOfGuests} Guests
          </p>
        </div>
        <div>
          <p className="text-white/50 text-[10px] uppercase tracking-widest mb-1">
            Wifi Code
          </p>
          <p className="text-[#C5A572] font-bold text-sm tracking-wider">
            {wifiCode}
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

export default function BookingsPage() {
  const router = useRouter();
  const { basePath } = useRoleBasePath();
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [showStayInfo, setShowStayInfo] = useState(true);

  const [bookings, setBookings] = useState<BookingItemResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeBookingDetail, setActiveBookingDetail] =
    useState<ActiveBookingDetail | null>(null);
  const [activeDetailLoading, setActiveDetailLoading] = useState(false);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getMyBookings();
      setBookings(response.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Categorize bookings dynamically (shared with the Upcoming/Active/Past tab pages)
  const { active: activeBooking, upcoming: upcomingBookings, past: pastBookings } =
    classifyBookings(bookings);

  // Stay Information panel needs fields (wifiCode/checkInTime/checkOutTime) that
  // only the single-booking detail endpoint returns, not the /bookings/my list.
  useEffect(() => {
    if (!activeBooking?.id) {
      setActiveBookingDetail(null);
      return;
    }
    let cancelled = false;
    setActiveDetailLoading(true);
    getBookingById(activeBooking.id)
      .then((res) => {
        if (!cancelled) setActiveBookingDetail(res.data);
      })
      .catch(() => {
        if (!cancelled) setActiveBookingDetail(null);
      })
      .finally(() => {
        if (!cancelled) setActiveDetailLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeBooking?.id]);

  const showActive =
    (activeFilter === "all" || activeFilter === "active") && !!activeBooking;
  const showUpcoming =
    (activeFilter === "all" || activeFilter === "upcoming") &&
    upcomingBookings.length > 0;
  const showPast =
    (activeFilter === "all" || activeFilter === "past") &&
    pastBookings.length > 0;
  const isEmpty = !showActive && !showUpcoming && !showPast;

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col bg-[#F5F0E8] min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-bold text-[#1A1A1A]">My Bookings</h1>
              <p className="text-sm text-[#5E6470]">
                Manage your luxury stays and planned escapes.
              </p>
            </div>

            {/* Filter pills */}
            <div className="flex items-center bg-white border border-[#EDEBE6] rounded-xl p-2 gap-2 overflow-x-auto">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => setActiveFilter(tab.value)}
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

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#C5A572]" />
              <p className="text-xs text-[#5E6470]">Loading bookings...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <p className="text-sm text-red-500 mb-3">{error}</p>
              <button
                onClick={fetchBookings}
                className="px-4 py-2 bg-[#1B2A41] text-white rounded-xl text-xs font-semibold hover:bg-[#243552] transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-6 w-full">
                {/* Active booking */}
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

                {isEmpty && <EmptyState filter={activeFilter} />}
              </div>

              {/* stay info + checklist panels */}
              <div className="w-full flex flex-col gap-4">
                {activeFilter === "all" && showStayInfo && activeBooking && (
                  <StayInfoPanel
                    booking={activeBooking}
                    detail={activeBookingDetail}
                    detailLoading={activeDetailLoading}
                    onClose={() => setShowStayInfo(false)}
                  />
                )}
                {activeFilter !== "upcoming" &&
                  activeFilter !== "past" &&

                  (activeBooking || USE_MOCK_CHECKLIST) && (
                    <ArrivalChecklistSection
                      variant={activeFilter === "active" ? "active" : "all-bookings"}
                      bookingId={activeBooking?.id}
                      onReportIssue={
                        activeFilter === "active"
                          ? () =>
                              router.push(
                                `${basePath}/booking/ArrivalCheckList${
                                  activeBooking?.id ? `?id=${activeBooking.id}` : ""
                                }`
                              )
                          : undefined
                      }
                    />
                  )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
