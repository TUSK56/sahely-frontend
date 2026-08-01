"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import Navbar from "@/src/components/shared/Navbar";
import {
  MapPin,
  BedDouble,
  Bath,
  Users,
  Calendar,
  Wifi,
  Waves,
  Umbrella,
  Loader2,
  X,
  AlertTriangle,
} from "lucide-react";
import { MdLockOutline } from "react-icons/md";
import {
  getMyBookings,
  cancelBooking,
  disputeBooking,
  useMawsemToken,
  previewCancellationRefund,
  type BookingItemResponse,
} from "@/src/app/renter/booking/bookingService";
import { getPropertyById } from "@/src/app/renter/propertyService";
import type { Property } from "@/src/types/property";
import {
  classifyBookings,
  CONFIRMED_BOOKING_STATUS,
  resolveBookingBadge,
  BOOKING_STATUS_BADGE_STYLES,
} from "@/src/features/bookings/classifyBookings";
import { onBookingsChanged } from "@/src/lib/bookingsSync";
import { ApiError } from "@/src/lib/api/client";
import { formatPropertyTime } from "@/src/lib/utils";
import { Award, Sparkles, CheckCircle2 } from "lucide-react";

import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
const LocationMap = dynamic(() => import("@/src/services/LocationMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-[#1B2A41]/5 flex items-center justify-center text-xs text-[#9AA1AC]">
      Loading map...
    </div>
  ),
});
 
type FilterTab = { label: string; href: string };

const INCLUDED_ICONS: Record<string, React.ReactNode> = {
  Pool: <Waves className="w-3.5 h-3.5 text-[#5E6470]" />,
  WiFi: <Wifi className="w-3.5 h-3.5 text-[#5E6470]" />,
  Beach: <Umbrella className="w-3.5 h-3.5 text-[#5E6470]" />,
  "Smart Lock": <MdLockOutline className="w-3.5 h-3.5 text-[#5E6470]" />,
  "Pets OK": <span className="w-1.5 h-1.5 rounded-full bg-green-500" />,
};

interface BookingDetailCardProps {
  booking: BookingItemResponse;
  onActionComplete: () => void;
}


function BookingDetailCard({ booking, onActionComplete }: BookingDetailCardProps) {
  const { basePath } = useRoleBasePath();
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [tokenApplied, setTokenApplied] = useState(false);
  const [isApplyingToken, setIsApplyingToken] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [tokenSuccessMessage, setTokenSuccessMessage] = useState<string | null>(null);

  const handleApplyMawsemToken = async () => {
    setIsApplyingToken(true);
    setTokenError(null);
    setTokenSuccessMessage(null);
    try {
      const response = await useMawsemToken({ booking_id: booking.id });
      if (response.success) {
        setTokenApplied(true);
        setTokenSuccessMessage(response.message || "MAWSEM Token applied successfully! Free cancellation unlocked.");
      } else {
        throw new Error(response.message || "Failed to apply MAWSEM Token.");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setTokenError(err.message);
      } else {
        setTokenError(err instanceof Error ? err.message : "Failed to apply MAWSEM Token. Please try again.");
      }
    } finally {
      setIsApplyingToken(false);
    }
  };

  const [property, setProperty] = useState<Property | null>(null);

  useEffect(() => {
    let active = true;
    getPropertyById(booking.propertyId)
      .then((res) => {
        if (active && res.data) setProperty(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [booking.propertyId]);

  // Standard fields mapped or fell back
const checkInDate = new Date(booking.checkIn);
  const checkOutDate = new Date(booking.checkOut);

  // Estimated only — the backend (POST /bookings/:id/cancel) computes and
  // returns the real refund percentage; there is no preview endpoint, so
  // this mirrors the same rule set client-side purely to inform the user
  // before they confirm.
  const cancellationPreview = previewCancellationRefund(booking, tokenApplied);
  const bookingPaymentAmount = booking.priceBreakdown
    ? booking.priceBreakdown.subtotal + (booking.priceBreakdown.total - booking.priceBreakdown.subtotal - booking.priceBreakdown.serviceFee - booking.priceBreakdown.securityDeposit)
    : booking.totalPrice;
  const estimatedRefundAmount = Math.round(bookingPaymentAmount * (cancellationPreview.refundPercent / 100));
  const checkInFormatted = checkInDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const checkOutFormatted = checkOutDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const nights = Math.max(1, Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)));
  
  const pricePerNight = property?.pricePerNight || Math.round(booking.totalPrice / nights);
  const subtotal = pricePerNight * nights;
  const cleaningPlusVat = booking.totalPrice - subtotal;
    const title = property?.title || booking.title;

  const image = booking.propertyImage || property?.images?.[0];
  const handleCancelSubmit = async () => {
    if (!reason.trim()) {
      setActionError("Please provide a reason for cancellation.");
      return;
    }
    setIsSubmitting(true);
    setActionError(null);
    try {
      await cancelBooking(booking.id, { reason });
      setActionSuccess("Booking cancelled successfully.");
      setTimeout(() => {
        setShowCancelModal(false);
        setReason("");
        setActionSuccess(null);
        onActionComplete();
      }, 2000);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to cancel booking.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDisputeSubmit = async () => {
    if (!reason.trim()) {
      setActionError("Please provide a reason for the dispute.");
      return;
    }
    setIsSubmitting(true);
    setActionError(null);
    try {
      await disputeBooking(booking.id, { reason });
      setActionSuccess("Dispute submitted successfully.");
      setTimeout(() => {
        setShowDisputeModal(false);
        setReason("");
        setActionSuccess(null);
        onActionComplete();
      }, 2000);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to submit dispute.");
    } finally {
      setIsSubmitting(false);
    }
  };

   const statusBadge = resolveBookingBadge(booking);
  const statusBadgeStyle = BOOKING_STATUS_BADGE_STYLES[statusBadge] ?? "bg-gray-100 text-[#5E6470]";
 const location = property?.location
    ? `${property.location.city}, ${property.location.country}`
    : booking.location ;

  const mapCoords =
    property?.location && Number.isFinite(property.location.lat) && Number.isFinite(property.location.lng)
      ? { lat: property.location.lat, lng: property.location.lng }
      : null;
  const mapAddress = property?.location?.address || location;

  return (
    <div className="overflow-hidden bg-white border border-[#EDEBE6] rounded-2xl shadow-sm mb-6">
      {/* Image gallery */}
      <div className="grid grid-cols-2 gap-1" style={{ height: 260 }}>
        <div className="col-span-1 row-span-2 relative overflow-hidden" style={{ height: 260 }}>
          <img src={image} alt={booking.title} className="w-full h-full object-cover" />
          <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-[#1B2A41] text-[10px] font-bold px-3 py-1.5 rounded-full shadow-sm">
            Ref: {booking.bookingRef}
          </span>
        </div>
        <div className="overflow-hidden" style={{ height: 129 }}>
          <img src={ image} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="overflow-hidden" style={{ height: 129 }}>
          <img src={ image} alt="" className="w-full h-full object-cover" />
        </div>
      </div>

      <div className="p-5 flex flex-col gap-5">
        {/* Title & Location */}
        <div>
          <h2 className="font-bold text-xl text-[#1A1A1A] mb-1">{title}</h2>
        
         {location && (
        <p className="text-[#5E6470] text-xs flex items-center gap-1 mb-1.5">
          <MapPin className="w-3 h-3 shrink-0" />
          {location}
        </p>
      )}
        </div>

        <div className="border-t border-[#EDEBE6]" />

        {/* Specs */}
        <div>
          <h2 className="font-semibold text-xs uppercase tracking-wider text-black mb-3">
            About This Place
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs text-[#5E6470] border border-gray-300 shadow-sm rounded-full px-3 py-1.5">
              <BedDouble className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>{property?.bedrooms} Beds</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#5E6470] border border-gray-300 shadow-sm rounded-full px-3 py-1.5">
              <Bath className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>{property?.bathrooms} Baths</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#5E6470] border border-gray-300 shadow-sm rounded-full px-3 py-1.5">
              <Users className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>{booking.numberOfGuests} Guests</span>
            </div>
          </div>
        </div>

        <div className="border-t border-[#EDEBE6]" />

        {/* Property location — read-only map, same as Payment Request/Property Details */}
        <div className="relative h-44 bg-[#EAEAEA] overflow-hidden rounded-xl">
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
            <div className="w-full h-full flex items-center justify-center text-[#B8BCC4]">
              <MapPin className="w-8 h-8" />
            </div>
          )}
          <span className={`absolute right-3 top-3 z-20 rounded-full px-3 py-1 text-[10px] font-bold tracking-wide shadow-sm ${statusBadgeStyle}`}>
            {statusBadge}
          </span>
        </div>

        <div className="border-t border-[#EDEBE6]" />

        {/* Reservation Details */}
        <div>
          <h2 className="font-bold uppercase tracking-widest text-black mb-3 text-xs">
            Reservation
          </h2>
          <div className="rounded-xl border border-[#EDEBE6] divide-y divide-[#EDEBE6] overflow-hidden bg-[#FAFAF8]">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-[#5E6470]">Status</span>
              <span className="text-sm font-semibold capitalize text-[#1B2A41]">
                {booking.status}
              </span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-[#5E6470]">Check-in</span>
              <span className="text-sm font-semibold text-[#1A1A1A]">
                {checkInFormatted} - {formatPropertyTime(property?.checkInTime)}
              </span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-[#5E6470]">Check-out</span>
              <span className="text-sm font-semibold text-[#1A1A1A]">
                {checkOutFormatted} - {formatPropertyTime(property?.checkOutTime)}
              </span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-[#5E6470]">Nights</span>
              <span className="text-sm font-semibold text-[#1A1A1A]">{nights}</span>
            </div>
          </div>
        </div>

        <div className="border-t border-[#EDEBE6]" />

        {/* What's included */}
        <div>
          <h2 className="font-bold uppercase tracking-widest text-black mb-3 text-xs">
            What&apos;s Included
          </h2>
          <div className="flex flex-wrap gap-2">
            {(property?.houseRules?.map(r => r.label) || ["Pool", "WiFi", "Beach", "Smart Lock"]).map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1A1A1A] px-3 py-1.5 rounded-full border border-gray-300 shadow-sm bg-white"
              >
                {INCLUDED_ICONS[item] || <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="border-t border-[#EDEBE6]" />

        {/* Price Breakdown */}
        <div>
          <h2 className="font-bold uppercase tracking-widest text-black mb-3 text-xs">
            Price
          </h2>
          <div className="flex flex-col gap-2 bg-[#FAFAF8] rounded-xl border border-[#EDEBE6] px-4 py-3">
            <div className="flex items-center justify-between text-sm py-2 px-2">
              <span className="text-[#5E6470]">
                {booking.currency} {pricePerNight.toLocaleString()} x {nights} nights
              </span>
              <span className="text-[#1A1A1A] font-medium">
                {subtotal.toLocaleString()}
              </span>
            </div>
            {cleaningPlusVat > 0 && (
              <>
                <div className="border-t border-[#EDEBE6]" />
                <div className="flex items-center justify-between text-sm py-2 px-2">
                  <span className="text-[#5E6470]">Fees & VAT</span>
                  <span className="text-[#1A1A1A] font-medium">
                    {cleaningPlusVat.toLocaleString()}
                  </span>
                </div>
              </>
            )}
            <div className="border-t border-[#EDEBE6] flex items-center justify-between px-4 py-3 bg-[#FAFAF8]">
              <span className="text-[#1A1A1A] font-semibold text-sm">Total paid</span>
              <span className="text-[#1B2A41] font-bold text-sm">
                {booking.currency} {(booking.totalPrice ?? 0).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-[#EDEBE6]" />

        {/* MAWSEM Token Section */}
        {booking.status === CONFIRMED_BOOKING_STATUS && (
          <>
            <div className="bg-[#1B2A41] text-white rounded-xl border border-white/10 p-5 flex flex-col gap-4 shadow-md overflow-hidden relative">
              <div className="absolute -right-8 -bottom-8 w-24 h-24 rounded-full bg-[#C5A572]/10 blur-xl pointer-events-none" />

              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#C5A572]/15 border border-[#C5A572]/20 flex items-center justify-center shrink-0">
                    <Award className="w-4.5 h-4.5 text-[#C9A04A]" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold tracking-wide uppercase text-[#C9A04A]">
                      AL MAWSEM Loyalty Program
                    </h3>
                    <p className="text-[10px] text-white/50 mt-0.5">
                      Redeem cancellation token
                    </p>
                  </div>
                </div>
                <Sparkles className="w-3.5 h-3.5 text-[#C9A04A] animate-pulse" />
              </div>

              <p className="text-xs text-white/80 leading-relaxed font-medium">
                Redeem a MAWSEM token on this booking to bypass standard compound policies and activate full cancellation flexibility.
              </p>

              {tokenError && (
                <div className="bg-red-950/40 border border-red-500/30 text-red-200 text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                  <span>{tokenError}</span>
                </div>
              )}

              {tokenSuccessMessage && (
                <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{tokenSuccessMessage}</span>
                </div>
              )}

              {!tokenApplied && !tokenSuccessMessage ? (
                <button
                  onClick={handleApplyMawsemToken}
                  disabled={isApplyingToken}
                  className="w-full bg-[#C9A04A] hover:bg-[#b08b3e] disabled:opacity-50 text-[#1B2A41] font-bold text-xs py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isApplyingToken ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin animate-pulse" />
                      Applying...
                    </>
                  ) : (
                    "Apply MAWSEM Cancellation Token"
                  )}
                </button>
              ) : (
                <div className="text-center py-1 text-[#C9A04A] text-xs font-bold flex items-center justify-center gap-1.5">
                  <span>✨ Token Active (Flexible Cancellation)</span>
                </div>
              )}
            </div>

            <div className="border-t border-[#EDEBE6]" />
          </>
        )}

        {/* Check-in / Smart Lock — the Smart Lock screen itself is safe to
            open any time (it only ever reveals a PIN once the backend's
            window+distance checks pass), so this link isn't gated on
            status the way Cancel below is. */}
        <Link
          href={`${basePath}/booking/codeLocked?bookingId=${booking.id}`}
          className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-[#1B2A41] text-[#1B2A41] text-sm font-semibold bg-white cursor-pointer hover:bg-[#F5F0E8] transition-colors"
        >
          <MdLockOutline className="w-4 h-4" />
          Check In / Unlock Door
        </Link>

        {/* Action Row */}
        {booking.status === CONFIRMED_BOOKING_STATUS && (
          <div className="flex gap-3">
            <button
              onClick={() => setShowCancelModal(true)}
              className="flex-1 py-2.5 rounded-xl border border-[#A64A4A] text-[#A64A4A] text-sm font-semibold bg-white cursor-pointer hover:bg-red-50 transition-colors"
            >
              Cancel Booking
            </button>
            {/* <button
              onClick={() => setShowDisputeModal(true)}
              className="flex-1 py-2.5 rounded-full border border-[#EDE8E0] text-[#1B2A41] text-sm font-semibold bg-[#EDE4D3] cursor-pointer hover:bg-[#E2D6C0] transition-colors"
            >
              Dispute Stay
            </button> */}
          </div>
        )}
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#A64A4A]">Cancel Booking</h3>
              <button onClick={() => setShowCancelModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            {actionError && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {actionError}
              </div>
            )}
            {actionSuccess && (
              <div className="mb-4 bg-green-50 border border-green-200 text-green-700 text-xs p-3 rounded-xl">
                {actionSuccess}
              </div>
            )}
           {/* Refund preview — estimated client-side; the backend computes
                and returns the final, authoritative refund percentage. */}
            <div className="mb-4 bg-[#FDFBF7] border border-[#EDE8E0] rounded-xl p-4 text-left">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-[#5E6470]">Estimated refund</span>
                <span className="text-sm font-bold text-[#1B2A41]">
                  {cancellationPreview.refundPercent}% · {booking.currency} {estimatedRefundAmount.toLocaleString()}
                </span>
              </div>
              {booking.priceBreakdown && booking.priceBreakdown.securityDeposit > 0 && (
                <p className="text-[11px] text-[#5E6470]">
                  Your {booking.currency} {booking.priceBreakdown.securityDeposit.toLocaleString()} security deposit is always refunded in full, regardless of this percentage.
                </p>
              )}
              <p className="text-[10px] text-[#9AA1AC] mt-1.5">
                Estimated — the final amount is confirmed when you submit this cancellation.
              </p>
            </div>

            <p className="text-xs text-[#5E6470] mb-3">
              Please let us know the reason you need to cancel this booking.
            </p>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Cancellation reason..."
              className="w-full text-sm border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#C5A572] resize-none mb-4"
              rows={4}
            />
            <button
              onClick={handleCancelSubmit}
              disabled={isSubmitting}
              className="w-full bg-[#A64A4A] text-white py-3 rounded-xl font-bold hover:bg-[#8F3B3B] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Confirm Cancellation
            </button>
          </div>
        </div>
      )}

      {/* Dispute Modal */}
      {showDisputeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#1B2A41]">Dispute Booking</h3>
              <button onClick={() => setShowDisputeModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            {actionError && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {actionError}
              </div>
            )}
            {actionSuccess && (
              <div className="mb-4 bg-green-50 border border-green-200 text-green-700 text-xs p-3 rounded-xl">
                {actionSuccess}
              </div>
            )}
            <p className="text-xs text-[#5E6470] mb-3">
              Provide a detailed reason for initiating this dispute. Our support team will review it.
            </p>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Dispute reason..."
              className="w-full text-sm border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#C5A572] resize-none mb-4"
              rows={4}
            />
            <button
              onClick={handleDisputeSubmit}
              disabled={isSubmitting}
              className="w-full bg-[#1B2A41] text-white py-3 rounded-xl font-bold hover:bg-[#243552] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Submit Dispute
            </button>
          </div>
        </div>
      )}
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
  const { basePath } = useRoleBasePath();
  const FILTER_TABS: FilterTab[] = [
    { label: "All", href: `${basePath}/booking` },
    { label: "Upcoming", href: `${basePath}/booking/upcoming` },
    { label: "Active", href: `${basePath}/booking/active` },
    { label: "Past", href: `${basePath}/booking/past` },
  ];
  const [bookings, setBookings] = useState<BookingItemResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getMyBookings();
      const { upcoming } = classifyBookings(response.data || []);
      setBookings(upcoming);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load upcoming bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    // A successful check-in/unlock, payment, cancellation, etc. dispatches
    // this. No polling — the backend is the only thing that ever moves a
    // booking out of Upcoming, this just reacts once it already has.
    return onBookingsChanged(fetchBookings);
  }, []);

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

        {/* Booking detail list */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#C5A572]" />
            <p className="text-xs text-[#5E6470]">Loading stays...</p>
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
        ) : bookings.length > 0 ? (
          <div className="flex flex-col gap-6 max-w-full">
            {bookings.map((booking) => (
              <BookingDetailCard
                key={booking.id}
                booking={booking}
                onActionComplete={fetchBookings}
              />
            ))}
          </div>
        ) : (
          <EmptyState />
        )}
      </div>
    </main>
  );
}
