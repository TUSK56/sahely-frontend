"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import { BookingHeaderTabs } from "./components/BookingHeaderTabs";
import {
  LockOpen,
  X,
  ChevronRight,
  MapPin,
  Calendar,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { FiAlertTriangle } from "react-icons/fi";
import { ArrivalChecklistSection } from "./components/ArrivalChecklistSection";
import { USE_MOCK_CHECKLIST } from "./data/checklist";
import { ImageIcon } from "lucide-react";
import {
  getBookingReview,
  type BookingReview,
} from "@/src/lib/bookingReviewsStore";
import {
  getMyBookings,
  getBookingById,
  type BookingItemResponse,
  type BookingDetailResponse,
} from "@/src/app/renter/booking/bookingService";
import { getPropertyById } from "@/src/app/renter/propertyService";
import type { Property } from "@/src/types/property";
import { formatCurrency, formatDate, formatPropertyTime, piastresToEgp } from "@/src/lib/utils";
import {
  classifyBookings,
  selectPrimaryBooking,
  isActiveBooking,
  isPastBooking,
  isBookingPayable,
  resolveBookingBadge,
  getDoorAccessWindow,
  BOOKING_STATUS_BADGE_STYLES,
} from "@/src/features/bookings/classifyBookings";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
import { onBookingsChanged } from "@/src/lib/bookingsSync";
import { PayNowButton } from "./components/PayNowButton";
import {
  DoorAccessAlertDialog,
  buildDoorAccessAlertContent,
  type DoorAccessAlertVariant,
} from "./components/DoorAccessAlertDialog";

type ActiveBookingDetail = BookingDetailResponse["data"];

interface ActiveBookingCardProps {
  booking: BookingItemResponse;
  property: Property | null;
  onPaid: () => void;
}

function ActiveBookingCard({ booking, property, onPaid }: ActiveBookingCardProps) {
  const statusBadge = resolveBookingBadge(booking);
  const statusBadgeStyle = BOOKING_STATUS_BADGE_STYLES[statusBadge] ?? "bg-white/15 text-white";
  const router = useRouter();
  const { basePath, supportPath } = useRoleBasePath();
 
  const image =
    property?.images?.[0] ||
    booking.propertyImage ;
  const title = property?.title || booking.title;
  const location = property?.location
    ? `${property.location.city}, ${property.location.country}`
    : booking.location ;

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

  const detailsTab = isActiveBooking(booking) ? "active" : isPastBooking(booking) ? "past" : "upcoming";

  const [doorAlertVariant, setDoorAlertVariant] = useState<DoorAccessAlertVariant | null>(null);

  // Door Access gating only — never a lifecycle decision. The button stays
  // visible at all times; pressing it before check-in or after check-out
  // just explains why, without ever reaching the backend. Between the two,
  // the existing Smart Lock flow (GPS/PIN, entirely backend-driven) runs
  // exactly as before.
  const handleUnlockDoorPress = () => {
    const window = getDoorAccessWindow(booking);
    if (window === "before-checkin") {
      setDoorAlertVariant("too-early");
      return;
    }
    if (window === "after-checkout") {
      setDoorAlertVariant("booking-ended");
      return;
    }
    router.push(`${basePath}/booking/codeLocked?bookingId=${booking.id}`);
  };

  // Only real check-in/check-out dates are available on this card (the
  // hourly time label only exists on the single-booking detail endpoint,
  // not this list item) — so the alert shows dates only, never a fabricated
  // time.
  const doorAlertContent = doorAlertVariant
    ? buildDoorAccessAlertContent(doorAlertVariant, {
        checkInDateLabel: checkInLabel,
        checkOutDateLabel: checkOutLabel,
      })
    : null;

  return (
    <div
      className="relative rounded-2xl overflow-hidden w-full"
      style={{ minHeight: 260 }}
    >
      <img
        src={image}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover"
      />
      {/* Dark gradient overlay from bottom */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A41] via-[#1B2A41]/50 to-transparent" />

      {/* Booking ref — same corner-badge pattern used on the upcoming/past cards */}
      <span className="absolute left-3 top-3 bg-white/90 backdrop-blur-sm text-[#1B2A41] text-[10px] font-bold px-3 py-1.5 rounded-full shadow-sm">
        Ref: {booking.bookingRef}
      </span>

      {/* Status badge — derived from the real booking status, never hardcoded */}
      <span
        className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold tracking-wide shadow-sm ${statusBadgeStyle}`}
      >
        {statusBadge}
      </span>

      {/* Content anchored to bottom */}
      <div
        className="relative flex flex-col justify-end px-5 py-5 sm:px-6 sm:py-6"
        style={{ minHeight: 260 }}
      >
        <h2 className="text-white font-bold text-xl sm:text-2xl mb-1 leading-tight drop-shadow">
          {title}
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
              onClick={handleUnlockDoorPress}
              className="flex items-center gap-2 bg-white backdrop-blur-sm border
               border-white/30 text-black text-xs
               font-semibold px-5 py-1.5 rounded-full hover:bg-white/25 
               active:bg-white/30 transition-colors cursor-pointer"
            >
              <LockOpen className="w-3.5 h-3.5 text-black" />
              Unlock Door
            </button>
          <button className="flex items-center gap-2 bg-white/5 backdrop-blur-xs border border-white/30 text-white text-xs font-semibold px-4 py-1.5 rounded-xl hover:bg-white/25 active:bg-white/30 transition-colors">
            Concierge Request
          </button>
          {isBookingPayable(booking) && (
            <PayNowButton
              bookingId={booking.id}
              onPaid={onPaid}
              className="flex items-center gap-2 bg-[#C5A572] border border-[#C5A572]/60 text-[#1A1A1A] text-xs font-semibold px-4 py-1.5 rounded-xl hover:bg-[#B4966760] active:bg-white/30 transition-colors cursor-pointer disabled:opacity-60"
            />
          )}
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
            href={`${basePath}/booking/${detailsTab}?id=${booking.id}`}
            className="ml-auto flex items-center gap-0.5 text-white/80 hover:text-white text-xs font-semibold transition-colors"
          >
            View Details
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {doorAlertContent && (
        <DoorAccessAlertDialog
          open={!!doorAlertVariant}
          onClose={() => setDoorAlertVariant(null)}
          icon={doorAlertContent.icon}
          title={doorAlertContent.title}
          description={doorAlertContent.description}
          info={doorAlertContent.info}
          actions={[{ label: "Got it", onClick: () => setDoorAlertVariant(null) }]}
        />
      )}
    </div>
  );
}

interface UpcomingBookingCardProps {
  booking: BookingItemResponse;
  highlighted?: boolean;
}

function UpcomingBookingCard({
 booking, highlighted }: UpcomingBookingCardProps) {
  const { basePath } = useRoleBasePath();
  const [property, setProperty] = useState<Property | null>(null);

  useEffect(() => {
    let active = true;
    getPropertyById(booking.propertyId)
      .then((res) => {
        if (active) setProperty(res.data ?? null);
      })
      .catch(() => {
        if (active) setProperty(null);
      });
    return () => {
      active = false;
    };
  }, [booking.propertyId]);

 const image = property?.images?.[0] || booking.propertyImage;

const location = property?.location
  ? `${property.location.city}, ${property.location.country}`
  : booking.location;

const title = property?.title || booking.title;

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
  <div
    data-booking-id={booking.id}
    className={`bg-white rounded-2xl overflow-hidden border h-[160px] shadow-sm cursor-pointer
      flex hover:shadow-md transition-shadow group ${
        highlighted
          ? "border-[#C5A572] ring-2 ring-[#C5A572]/40"
          : "border-[#EDEBE6]"
      }`}
  >
    <div
      className="relative w-40 sm:w-40 shrink-0 overflow-hidden"
      style={{ minHeight: 150 }}
    >
      {image ? (
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-[#EAEAEA] text-[#B8BCC4]">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <rect
              x="3"
              y="3"
              width="18"
              height="18"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle
              cx="8.5"
              cy="8.5"
              r="1.5"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M21 15l-5-5L5 21"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      )}
    </div>

    <div className="flex flex-col p-3 sm:p-4 flex-1 min-w-0">
      <div className="flex justify-between gap-1.5 mb-0.5">
        <p className="font-semibold text-[#1A1A1A] text-sm leading-tight truncate">
          {title}
        </p>

        <span className="bg-blue-50 text-[10px] font-bold px-3 py-1 rounded-full shrink-0">
          {badge}
        </span>
      </div>

      {location && (
        <p className="text-[#5E6470] text-xs flex items-center gap-1 mb-1.5">
          <MapPin className="w-3 h-3 shrink-0" />
          {location}
        </p>
      )}

      <span className="text-[#C5A572] text-xs font-medium">
        {checkInLabel} – {checkOutLabel}
      </span>

      <div className="mt-auto pt-2.5 border-t border-gray-50 flex items-center justify-between gap-2">
        <div className="flex items-center -space-x-1.5">
          <div className="w-6 h-6 rounded-full bg-[#D4C5A9] border-2 border-white" />
          <div className="w-6 h-6 rounded-full bg-[#B8935A] border-2 border-white" />
        </div>

        <Link
          href={`${basePath}/booking/upcoming`}
          className="text-black text-xs font-semibold flex items-center gap-0.5 transition-colors"
        >
          Manage Booking
          <ChevronRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  </div>
);
}

interface RequestBookingCardProps {
  booking: BookingItemResponse;
  onPaid: () => void;
  highlighted?: boolean;
}

function RequestBookingCard({ booking, onPaid, highlighted }: RequestBookingCardProps) {
  const [property, setProperty] = useState<Property | null>(null);

  useEffect(() => {
    let active = true;
    getPropertyById(booking.propertyId)
      .then((res) => {
        if (active) setProperty(res.data ?? null);
      })
      .catch(() => {
        if (active) setProperty(null);
      });
    return () => {
      active = false;
    };
  }, [booking.propertyId]);
    const title = property?.title ?? booking.title;

  const image = property?.images?.[0] || booking.propertyImage;
  const location = property?.location
    ? `${property.location.city}, ${property.location.country}`
    : booking.location;

  const checkInDate = new Date(booking.checkIn);
  const checkOutDate = new Date(booking.checkOut);
  const checkInLabel = checkInDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const checkOutLabel = checkOutDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const statusBadge = resolveBookingBadge(booking);
  const statusBadgeStyle = BOOKING_STATUS_BADGE_STYLES[statusBadge] ?? "bg-gray-100 text-[#5E6470]";
console.log({
  id: booking.id,
  title,
  image,
  location,
  property,
  payable: isBookingPayable(booking),
});
  return (
    <div
      data-booking-id={booking.id}
      className={`bg-white rounded-2xl overflow-hidden border shadow-sm flex 
        hover:shadow-lg hover:-translate-y-0.5 transition-all
         duration-300 group ${
        highlighted ? "border-[#C5A572] ring-2 ring-[#C5A572]/40" : "border-[#EDEBE6]"
      }`}
    >
      <div className="relative w-[38%] min-w-[32px] shrink-0
       overflow-hidden cursor-pointer" style={{ minHeight: 150 }}>
        {image ? (

          <>
            <img
              src={image}
              alt={booking.title}
              className="w-full h-full object-cover group-hover:scale-105 
              transition-transform duration-500"
            />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t
             from-black/35 to-transparent pointer-events-none" />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#EAEAEA] text-[#B8BCC4]">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
        )}
      </div>

      <div className="flex flex-col p-4 sm:p-5 flex-1 min-w-0 gap-2">
        <div className="flex items-start justify-between gap-2">
          <p className="font-bold text-[#1A1A1A] text-[13px] leading-snug line-clamp-2 min-h-[36px] min-w-0">
            {title}
          </p>
          <span className={`text-[9px] font-bold px-2.5 py-1 rounded-full shrink-0 tracking-wide ${statusBadgeStyle}`}>
            {statusBadge}
          </span>
        </div>
        <p
          className={`text-[#9CA3AF] text-xs flex items-center gap-1 -mt-1 ${
            location ? "" : "invisible"
          }`}
          aria-hidden={!location}
        >
          <MapPin className="w-3 h-3 shrink-0" />
          <span className="truncate">{location}</span>
        </p>

        <span className="text-[#C5A572] text-xs font-medium">
          {checkInLabel} – {checkOutLabel}
        </span>

        <div className="mt-auto pt-3 border-t border-gray-50 flex flex-col gap-2.5">
          <p className="text-black text-sm font-bold ">
            {formatCurrency(booking.totalPrice, booking.currency)}
          </p>
          {isBookingPayable(booking) ? (
            <PayNowButton
              bookingId={booking.id}
              onPaid={onPaid}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1B2A41] py-2.5 text-xs font-bold text-white transition-all duration-200 hover:bg-[#243552] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            />
          ) : (
            <div
              className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold invisible"
              aria-hidden="true"
            >
              Pay Now
            </div>
          )}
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
  const [properties, setProperties] = useState<Record<string, Property>>({});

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

  useEffect(() => {
    let mounted = true;

    const loadProperties = async () => {
      const entries = await Promise.all(
        bookings.map(async (booking) => {
          try {
            const res = await getPropertyById(booking.propertyId);
            return [booking.propertyId, res.data] as const;
          } catch {
            return [booking.propertyId, null] as const;
          }
        })
      );

      if (!mounted) return;

      const map: Record<string, Property> = {};

      entries.forEach(([id, property]) => {
        if (property) {
          map[id] = property;
        }
      });

      setProperties(map);
    };

    if (bookings.length > 0) {
      loadProperties();
    }

    return () => {
      mounted = false;
    };
  }, [bookings]);

  const handleViewReceipt = (id: string) => {
    setLoadingReceiptId(id);

    const booking = bookings.find((b) => b.id === id);
    if (booking) {
      setSelectedReceipt({ ...booking, property: properties[booking.propertyId] });
    }

    setLoadingReceiptId(null);
  };
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm overflow-hidden">
      {/* Mobile: cards */}
      <div className="md:hidden divide-y divide-gray-100">
        {bookings.map((booking) => {
          const property = properties[booking.propertyId];
          const image = property?.images?.[0] ?? booking.propertyImage ?? null;

          const location = property?.location
            ? [property.location.city, property.location.country].filter(Boolean).join(", ")
            : booking.location;

          const title = property?.title ?? booking.title;

          const checkInLabel = new Date(booking.checkIn).toLocaleDateString(
            "en-US",
            {
              month: "short",
              day: "numeric",
            }
          );

          const checkOutLabel = new Date(booking.checkOut).toLocaleDateString(
            "en-US",
            {
              month: "short",
              day: "numeric",
            }
          );

          return (
            <div key={booking.id} className="flex gap-3 p-4 ">
              <div className="w-20 h-20 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-[#F7F7F7]">
                {image ? (
                  <img
                    src={image}
                    alt={title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#B8BCC4]">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-semibold text-[#1A1A1A]">
                  {title}
                </p>

                <p className="truncate text-xs text-[#9CA3AF] mb-1">
                  {location || "—"}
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
        const property = properties[booking.propertyId];

        // property.images is already cover-first-ordered (see the Property
        // type) — no separate coverImageUrl/is_cover field exists on it.
        const image = property?.images?.[0] ?? booking.propertyImage ?? null;

        const location = property?.location
          ? [property.location.city, property.location.country].filter(Boolean).join(", ")
          : booking.location;

        const title = property?.title ?? booking.title;

        const checkInLabel = new Date(booking.checkIn).toLocaleDateString(
          "en-US",
          {
            month: "short",
            day: "numeric",
          }
        );

        const checkOutLabel = new Date(booking.checkOut).toLocaleDateString(
          "en-US",
          {
            month: "short",
            day: "numeric",
          }
        );

        return (
          <tr
            key={booking.id}
            className={`border-b border-gray-100 transition-colors hover:bg-gray-100 ${
              i % 2 === 1 ? "bg-gray-50/40" : ""
            }`}
          >
            <td className="w-2/5 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-[#F7F7F7]">
                  {image ? (
                    <img
                      src={image}
                      alt={title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#B8BCC4]">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#1A1A1A]">
                    {title}
                  </p>

                  <p className="truncate text-xs text-[#9CA3AF]">
                    {location || "—"}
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
                {booking.currency}{" "}
                {(booking.totalPrice ?? 0).toLocaleString()}
              </span>
            </td>

            <td className="w-1/5 px-5 py-4">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`${basePath}/booking/review?id=${booking.id}`}
                  className="whitespace-nowrap text-xs font-semibold text-[#C5A572] hover:underline transition-colors"
                >
                  {reviews[booking.id]
                    ? "Edit Review"
                    : "Write a Review"}
                </Link>

                <button
                  onClick={() => handleViewReceipt(booking.id)}
                  disabled={loadingReceiptId === booking.id}
                  className="whitespace-nowrap text-xs font-semibold text-[#1A1A1A] hover:underline cursor-pointer disabled:opacity-50"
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
                  {selectedReceipt.property?.title ?? selectedReceipt.title}
                </span>
              </div>

              {/* <div className="flex justify-between">
                <span className="text-[#5E6470]">Guest</span>
                <span className="font-semibold">
                  {`${selectedReceipt.renter?.firstName ?? ""} ${selectedReceipt.renter?.lastName ?? ""}`.trim()}
                </span>
              </div> */}

              <div className="flex justify-between">
                <span className="text-[#5E6470]">Guests</span>
                <span className="font-semibold">
                  {`${selectedReceipt.numberOfGuests ?? 0} ${
                    (selectedReceipt.numberOfGuests ?? 0) === 1 ? "Guest" : "Guests"
                  }`}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#5E6470]">Reference</span>
                <span className="font-semibold">
                  {selectedReceipt.reference}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#5E6470]">Check-In</span>
                <span className="font-semibold">
                  {new Date(selectedReceipt.checkIn).toLocaleDateString()}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#5E6470]">Check-Out</span>
                <span className="font-semibold">
                  {new Date(selectedReceipt.checkOut).toLocaleDateString()}
                </span>
              </div>

              <div className="border-t pt-2 my-2" />

              <div className="flex justify-between">
                <span className="text-[#5E6470]">Subtotal</span>
                <span>
                  {piastresToEgp(selectedReceipt.baseAmount ?? 0).toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#5E6470]">VAT</span>
                <span>
                  {piastresToEgp(selectedReceipt.vatPiastres ?? 0).toLocaleString()}
                </span>
              </div>

              {piastresToEgp(selectedReceipt.securityDepositPiastres ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#5E6470]">Security Deposit</span>
                  <span>
                    {piastresToEgp(selectedReceipt.securityDepositPiastres ?? 0).toLocaleString()}
                  </span>
                </div>
              )}

              <div className="border-t pt-2 flex justify-between font-bold text-[#1B2A41]">
                <span>Total Paid</span>
                <span>
                  {piastresToEgp(selectedReceipt.totalCharged ?? 0).toLocaleString()}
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
  property: Property | null;
  detail: ActiveBookingDetail | null;
  detailLoading: boolean;
  onClose: () => void;
}

function StayInfoPanel({
  booking,
  property,
  detail,
  detailLoading,
  onClose,
}: StayInfoPanelProps) {
  const wifiCode = detailLoading
    ? "Loading..."
    : detail?.wifiCode || "Not available";

  // Real property check-in/out times ("HH:MM:SS") via the shared formatter —
  // never a hardcoded time. property is the same heroProperty already fetched
  // for the Hero card, reused here instead of a second fetch.
  const checkInFormatted = booking.checkIn ? formatDate(new Date(booking.checkIn)) : "—";
  const checkOutFormatted = booking.checkOut ? formatDate(new Date(booking.checkOut)) : "—";
  const checkInTime = formatPropertyTime(property?.checkInTime);
  const checkOutTime = formatPropertyTime(property?.checkOutTime);
  return (
  <div className="bg-[#1B2A41] rounded-2xl p-5">
  {/* Header */}
  <div className="flex items-center justify-between mb-5">
    <h2 className="text-[#C5A572] font-bold text-xl">
      Stay Information
    </h2>

    <button
      onClick={onClose}
      className="text-white/50 hover:text-white transition-colors"
    >
      <X className="w-4 h-4" />
    </button>
  </div>

  {/* Check-in / Check-out */}
  <div className="grid grid-cols-2 gap-6 pb-5 mb-5 border-b border-white/10">
    <div className="flex flex-col gap-1">
      <span className="text-xs uppercase tracking-wide text-white/50">
        Check-in
      </span>

      <span className="text-sm font-semibold text-white">
        {checkInFormatted} - {checkInTime}

      </span>

    </div>

    <div className="flex flex-col gap-1">
      <span className="text-xs uppercase tracking-wide text-white/50">
        Check-out
      </span>

      <span className="text-sm font-semibold text-white">
        {checkOutFormatted} - {checkOutTime}

      </span>

    
    </div>
  </div>

  {/* Guests + Wifi */}
  <div className="grid grid-cols-2 gap-6 pb-5 mb-5 border-b border-white/10">
    <div>
      <p className="text-xs uppercase tracking-wide text-white/50 mb-1">
        Guests
      </p>

      <p className="text-white font-semibold">
        {booking.numberOfGuests} Guest
      </p>
    </div>

    <div>
      <p className="text-xs uppercase tracking-wide text-white/50 mb-1">
        Wi-Fi Code
      </p>

      <p className="text-[#C5A572] font-bold tracking-wide">
        {wifiCode}
      </p>
    </div>
  </div>

  {/* Early checkout */}
  <div className="flex items-center justify-between">
    <span className="text-sm text-white/60">
      Need an early checkout?
    </span>

    <button className="text-[#C5A572] text-sm font-semibold hover:underline transition-colors">
      Request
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
      <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">No bookings yet</h3>
      <p className="text-[#5E6470] text-sm max-w-xs leading-relaxed">
        Start exploring properties to book your next coastal getaway.
      </p>
    </div>
  );
}

function BookingsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { basePath } = useRoleBasePath();
  const [showStayInfo, setShowStayInfo] = useState(true);

  // Shown once right after a booking request is created (payDetails redirects
  // here instead of the payment Success page now, since nothing has been
  // charged yet). Read once on mount, then the query params are stripped so
  // a refresh or back-navigation doesn't repeat the banner.
  const [requestSentRef, setRequestSentRef] = useState<string | null>(null);
  // Set when a booking-related notification (e.g. BOOKING_APPROVED) links
  // here via metadata.bookingId — scrolls to and highlights that card below
  // instead of leaving the renter to hunt for it in the list.
  const [highlightBookingId, setHighlightBookingId] = useState<string | null>(null);
  useEffect(() => {
    const requestSent = searchParams.get("requestSent") === "1";
    const linkedBookingId = searchParams.get("bookingId");
    if (!requestSent && !linkedBookingId) return;
    if (requestSent) setRequestSentRef(searchParams.get("ref"));
    if (linkedBookingId) setHighlightBookingId(linkedBookingId);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("requestSent");
    params.delete("ref");
    params.delete("bookingId");
    const query = params.toString();
    router.replace(`${basePath}/booking${query ? `?${query}` : ""}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [bookings, setBookings] = useState<BookingItemResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeBookingDetail, setActiveBookingDetail] =
    useState<ActiveBookingDetail | null>(null);
  const [activeDetailLoading, setActiveDetailLoading] = useState(false);

  // Full property record for the hero (getPropertyById's normalizer gives a
  // real cover-first-ordered gallery and structured location — the booking
  // list item only carries a single denormalized image/location snapshot).
  const [heroProperty, setHeroProperty] = useState<Property | null>(null);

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

  // Once the linked booking has actually rendered, scroll it into view.
  useEffect(() => {
    if (!highlightBookingId || loading) return;
    const node = document.querySelector(`[data-booking-id="${highlightBookingId}"]`);
    node?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [highlightBookingId, loading, bookings]);

  useEffect(() => {
    fetchBookings();
    // Per the backend contract, booking state only ever changes as the
    // result of a user action (payment, check-in/unlock, cancellation,
    // owner approval/rejection) — each already calls notifyBookingsChanged()
    // itself, so this is the only refresh trigger besides the initial fetch.
    // No polling, no refetch-on-focus: the frontend never re-derives state
    // on a timer, it only reacts to a signal that something real happened.
    return onBookingsChanged(fetchBookings);
  }, []);

  const classified = classifyBookings(bookings);
  const {
    pending: pendingBookings,
    awaitingPayment: awaitingPaymentBookings,
    upcoming: upcomingBookings,
    past: pastBookings,
  } = classified;

  // Single source of truth for "the current booking" everywhere on this page —
  // Header, Hero, Stay Information, and Booking Details all key off this same
  // value so they can never disagree about which booking is being shown.
  const heroBooking = selectPrimaryBooking(classified);

  useEffect(() => {
    if (!heroBooking?.propertyId) {
      setHeroProperty(null);
      return;
    }
    let cancelled = false;
    getPropertyById(heroBooking.propertyId)
      .then((res) => {
        if (!cancelled) setHeroProperty(res.data ?? null);
      })
      .catch(() => {
        if (!cancelled) setHeroProperty(null);
      });
    return () => {
      cancelled = true;
    };
  }, [heroBooking?.propertyId]);

  // Stay Information panel needs fields (wifiCode/checkInTime/checkOutTime) that
  // only the single-booking detail endpoint returns, not the /bookings/my list.
  useEffect(() => {
    if (!heroBooking?.id) {
      setActiveBookingDetail(null);
      return;
    }
    let cancelled = false;
    setActiveDetailLoading(true);
    getBookingById(heroBooking.id)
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
  }, [heroBooking?.id]);

  const showActive = !!heroBooking;
  const showUpcoming = upcomingBookings.length > 0;
  const showPast = pastBookings.length > 0;
  const showPending = pendingBookings.length > 0;
  const showAwaitingPayment = awaitingPaymentBookings.length > 0;

  const isEmpty =
    !showActive && !showUpcoming && !showPast && !showPending && !showAwaitingPayment;

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col bg-[#F5F0E8] min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <BookingHeaderTabs activeTabLabel="All" />

          {requestSentRef !== null && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 px-4 py-3.5 text-green-800">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">
                  Your booking request has been sent{requestSentRef ? ` (Ref: ${requestSentRef})` : ""}.
                </p>
                <p className="text-xs mt-0.5">
                  Waiting for the owner to approve or reject. You&apos;ll receive a notification once they respond.
                </p>
              </div>
            </div>
          )}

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
                {/* Hero: `heroBooking` (selectPrimaryBooking) — the same
                    booking driving the Stay Information panel and Booking
                    Details below, for every role. Hidden entirely when
                    there's nothing to show. */}
                {showActive && heroBooking && (
                  <ActiveBookingCard
                    booking={heroBooking}
                    property={heroProperty}
                    onPaid={fetchBookings}
                  />
                )}

                {/* Pending Requests — awaiting the owner's decision */}
                 {showPending && (
                  <section>
                    <h2 className="text-[#1A1A1A] font-bold text-[15px] mb-3">
                      Pending Requests
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {pendingBookings.map((b) => (
                        <RequestBookingCard
                          key={b.id}
                          booking={b}
                          onPaid={fetchBookings}
                          highlighted={b.id === highlightBookingId}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* Awaiting Payment — owner approved, payment not yet completed */}
                {showAwaitingPayment && (
                  <section>
                    <h2 className="text-[#1A1A1A] font-bold text-[15px] mb-3">
                      Awaiting Payment
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {awaitingPaymentBookings.map((b) => (
                        <RequestBookingCard
                          key={b.id}
                          booking={b}
                          onPaid={fetchBookings}
                          highlighted={b.id === highlightBookingId}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* Upcoming retreats */}
                {showUpcoming && (
                  <section>
                    <h2 className="text-[#1A1A1A] font-bold text-[15px] mb-3">
                      Upcoming Retreats
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {upcomingBookings.map((b) => (
                        <UpcomingBookingCard
                          key={b.id}
                          booking={b}
                          highlighted={b.id === highlightBookingId}
                        />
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

                {isEmpty && <EmptyState />}
              </div>

              {/* stay info + checklist panels */}
              <div className="w-full flex flex-col gap-4">
                {showStayInfo && heroBooking && (
                  <StayInfoPanel
                    booking={heroBooking}
                    property={heroProperty}
                    detail={activeBookingDetail}
                    detailLoading={activeDetailLoading}
                    onClose={() => setShowStayInfo(false)}
                  />
                )}
                {/* {(heroBooking || USE_MOCK_CHECKLIST) && (
                  <ArrivalChecklistSection
                    variant="all-bookings"
                    bookingId={heroBooking?.id}
                  />
                )} */}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function BookingsPage() {
  return (
    <Suspense fallback={null}>
      <BookingsPageContent />
    </Suspense>
  );
}
