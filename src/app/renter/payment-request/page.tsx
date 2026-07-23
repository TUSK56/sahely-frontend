"use client";

import { Suspense, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2, AlertCircle, MapPin } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
import { getBookingById, type BookingItemResponse } from "@/src/app/renter/booking/bookingService";
import { getPropertyById } from "@/src/app/renter/propertyService";
import type { Property } from "@/src/types/property";
import { formatCurrency, formatShortDate } from "@/src/lib/utils";
import {
  resolveBookingStatusBadge,
  BOOKING_STATUS_BADGE_STYLES,
  isBookingPayable,
  PAID_PAYMENT_STATUS,
  PENDING_OWNER_APPROVAL_STATUS,
  CANCELLED_STATUS,
} from "@/src/features/bookings/classifyBookings";
import { PayNowButton } from "@/src/app/renter/booking/components/PayNowButton";

// Read-only display only — this page never edits a property's location, so it
// reuses the shared LocationMap exactly as-is (see LocationMap's `readOnly`
// prop) instead of duplicating the Add Property page's editable LocationInfo
// form/state.
const LocationMap = dynamic(() => import("@/src/services/LocationMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-[#1B2A41]/5 flex items-center justify-center text-xs text-[#9AA1AC]">
      Loading map...
    </div>
  ),
});

/**
 * Landing page for a BOOKING_APPROVED notification (metadata.bookingId).
 * Displays an already-created, owner-approved booking and reuses the
 * existing PayNowButton for the actual charge — this page never creates a
 * booking and never calls the payment API itself.
 */
function PaymentRequestContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { basePath } = useRoleBasePath();
  const bookingId = searchParams.get("bookingId") ?? "";

  const [booking, setBooking] = useState<BookingItemResponse | null>(null);
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBooking = async () => {
    if (!bookingId) {
      setError("Missing booking reference.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await getBookingById(bookingId);
      setBooking(res.data);
      if (res.data.propertyId) {
        try {
          const propRes = await getPropertyById(res.data.propertyId);
          setProperty(propRes.data ?? null);
        } catch {
          setProperty(null);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load this booking.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId]);

  if (loading) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex flex-1 items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-[#C5A572]" />
        </div>
      </main>
    );
  }

  if (error || !booking) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-[#5E6470] text-sm">
          <AlertCircle className="h-6 w-6 text-red-500" />
          {error || "Booking not found."}
        </div>
      </main>
    );
  }

  const statusBadge = resolveBookingStatusBadge(booking.status, booking.paymentStatus);
  const statusBadgeStyle = BOOKING_STATUS_BADGE_STYLES[statusBadge] ?? "bg-gray-100 text-[#5E6470]";
  const breakdown = booking.priceBreakdown;
  const totalAmount = breakdown?.total ?? booking.totalPrice;
  const location = property?.location
    ? `${property.location.city}, ${property.location.country}`
    : booking.location || "North Coast, Egypt";
  // Real coordinates only — getPropertyById() (propertyService.ts) already
  // normalizes the backend's flat latitude/longitude fields into
  // property.location.{lat,lng}; nothing here invents a fallback position.
  const mapCoords =
    property?.location && Number.isFinite(property.location.lat) && Number.isFinite(property.location.lng)
      ? { lat: property.location.lat, lng: property.location.lng }
      : null;
  const mapAddress = property?.location?.address || location;

  // Every branch below reads only booking.status / booking.paymentStatus —
  // nothing here is inferred from dates or hardcoded independent of what
  // the backend actually returned for this exact booking.
  const isPaid = booking.paymentStatus === PAID_PAYMENT_STATUS;
  const isPending = booking.status === PENDING_OWNER_APPROVAL_STATUS;
  const isCancelledBooking = booking.status === CANCELLED_STATUS;
  const payable = isBookingPayable(booking);

  return (
    <main className="min-h-screen flex flex-col min-w-0 bg-[#F5F0E8]">
      <Navbar />
      <div className="flex-1 flex items-start justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-full bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Property location — read-only map, never editable from this page */}
          <div className="relative h-44 bg-[#EAEAEA] overflow-hidden">
            {mapCoords ? (
              <>
                <LocationMap value={mapCoords} readOnly className="h-44" />
                <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/70 to-transparent px-3 pt-6 pb-2.5">
                  <p className="text-xs font-semibold text-white flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {mapAddress}
                  </p>
                </div>
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center 
              text-[#B8BCC4]">
                <MapPin className="w-8 h-8" />
              </div>
            )}
            <span className={`absolute right-3 top-3 z-20 rounded-full px-3 py-1 text-[10px] font-bold tracking-wide shadow-sm ${statusBadgeStyle}`}>
              {statusBadge}
            </span>
          </div>

          <div className="p-5 flex flex-col gap-5">
            <div>
              <h1 className="text-lg font-bold text-[#1A1A1A]">
                {property?.title || booking.propertyName || "Your stay"}
              </h1>
              <p className="text-xs text-[#5E6470] flex items-center gap-1 mt-1">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-[#C5A572]" />
                {location}
              </p>
            </div>

            {isPaid ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3">
                <p className="text-sm font-bold text-emerald-800">Payment completed successfully.</p>
              </div>
            ) : isPending ? (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3">
                <p className="text-sm font-bold text-amber-800">Waiting for owner approval.</p>
              </div>
            ) : isCancelledBooking ? (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3">
                <p className="text-sm font-bold text-red-800">This booking has been cancelled.</p>
              </div>
            ) : payable ? (
              <div className="rounded-xl bg-[#C5A572]/10 border border-[#C5A572]/30 px-4 py-3">
                <p className="text-sm font-bold text-[#1A1A1A]">Your booking has been approved.</p>
                <p className="text-xs text-[#5E6470] mt-0.5">
                  Complete your payment to confirm your reservation.
                </p>
              </div>
            ) : (
              // Any other real status (e.g. CHECKED_IN, COMPLETED) — shown
              // verbatim rather than guessing a message for it.
              <div className="rounded-xl bg-gray-50 border border-gray-200 px-4 py-3">
                <p className="text-sm font-bold text-[#1A1A1A]">
                  Booking status: <span className="font-semibold">{statusBadge}</span>
                </p>
              </div>
            )}

            {payable && (
              <div className="flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3">
                <span className="text-xs text-[#9CA3AF] uppercase tracking-wide font-semibold">Amount to pay</span>
                <span className="text-base font-bold text-[#1A1A1A]">
                  {formatCurrency(totalAmount, booking.currency)}
                </span>
              </div>
            )}

            {/* Booking details */}
            <div className="rounded-xl border border-gray-100 divide-y divide-gray-100">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-xs text-[#9CA3AF]">Booking ref</span>
                <span className="text-sm font-semibold text-[#1A1A1A]">{booking.bookingRef}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-xs text-[#9CA3AF]">Check-in</span>
                <span className="text-sm font-semibold text-[#1A1A1A]">
                  {booking.checkIn ? formatShortDate(new Date(booking.checkIn)) : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-xs text-[#9CA3AF]">Check-out</span>
                <span className="text-sm font-semibold text-[#1A1A1A]">
                  {booking.checkOut ? formatShortDate(new Date(booking.checkOut)) : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-xs text-[#9CA3AF]">Guests</span>
                <span className="text-sm font-semibold text-[#1A1A1A]">{booking.numberOfGuests}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-xs text-[#9CA3AF]">Payment status</span>
                <span className="text-sm font-semibold text-[#1A1A1A]">{booking.paymentStatus}</span>
              </div>
            </div>

            {/* Price breakdown */}
            {breakdown ? (
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-[#5E6470]">
                  <span>
                    {formatCurrency(breakdown.pricePerNight, booking.currency)} × {breakdown.nights} night
                    {breakdown.nights > 1 ? "s" : ""}
                  </span>
                  <span>{formatCurrency(breakdown.subtotal, booking.currency)}</span>
                </div>
                <div className="flex items-center justify-between text-[#5E6470]">
                  <span>Cleaning fee</span>
                  <span>{formatCurrency(breakdown.serviceFee, booking.currency)}</span>
                </div>
                {breakdown.securityDeposit > 0 && (
                  <div className="flex items-center justify-between text-[#5E6470]">
                    <span>Security deposit</span>
                    <span>{formatCurrency(breakdown.securityDeposit, booking.currency)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-[#5E6470]">
                  <span>VAT / other fees</span>
                  <span>{formatCurrency(breakdown.otherFees, booking.currency)}</span>
                </div>
                <div className="flex items-center justify-between font-bold text-[#1A1A1A] border-t border-gray-100 pt-3">
                  <span>Total</span>
                  <span>{formatCurrency(breakdown.total, booking.currency)}</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between font-bold text-[#1A1A1A] border-t border-gray-100 pt-3 text-sm">
                <span>Total</span>
                <span>{formatCurrency(booking.totalPrice, booking.currency)}</span>
              </div>
            )}

            {/* Action — Pay Now only when the booking is actually payable */}
            {payable && (
              <PayNowButton
                bookingId={booking.id}
                onPaid={fetchBooking}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1B2A41] py-3.5 text-sm font-bold text-white shadow transition hover:bg-[#243552] disabled:opacity-60 cursor-pointer"
              />
            )}
            {isPaid && (
              <button
                onClick={() => router.push(`${basePath}/booking`)}
                className="w-full rounded-xl border border-gray-200 py-3 text-sm font-semibold text-[#1A1A1A] hover:bg-gray-50 transition-colors cursor-pointer"
              >
                View My Bookings
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function PaymentRequestPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F5F0E8]">
          <Loader2 className="h-8 w-8 animate-spin text-[#C5A572]" />
        </div>
      }
    >
      <PaymentRequestContent />
    </Suspense>
  );
}
