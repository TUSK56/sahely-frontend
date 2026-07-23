"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, AlertTriangle, X } from "lucide-react";
import { payWithWallet } from "@/src/lib/api/payment";
import { getBookingById, type BookingItemResponse } from "@/src/app/renter/booking/bookingService";
import { notifyBookingsChanged } from "@/src/lib/bookingsSync";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
import { isInsufficientBalanceError } from "@/src/lib/utils";
import {
  isBookingPayable,
  PAID_PAYMENT_STATUS,
  PENDING_OWNER_APPROVAL_STATUS,
  CANCELLED_STATUS,
} from "@/src/features/bookings/classifyBookings";

const INSUFFICIENT_BALANCE_MESSAGE =
  "Insufficient wallet balance. Please add funds to your wallet before completing this payment.";

// The backend only accepts wallet-pay while a booking sits in its
// owner-approved, unpaid window (confirmed live: a payment-hold-expiry cron
// reverts that window once it lapses). Whatever status made this button
// render — a booking list fetched minutes ago, a notification opened after
// the hold already expired — can be stale by the time the renter actually
// clicks, so the real current status is described here instead of surfacing
// the backend's raw "Booking is not awaiting payment" wording verbatim.
function describeNotPayable(booking: BookingItemResponse): string {
  if (booking.paymentStatus === PAID_PAYMENT_STATUS) {
    return "This booking has already been paid.";
  }
  if (booking.status === PENDING_OWNER_APPROVAL_STATUS) {
    return "This booking is no longer awaiting payment — its approval window has expired. Please contact the owner to re-approve it.";
  }
  if (booking.status === CANCELLED_STATUS) {
    return "This booking has been cancelled.";
  }
  return "This booking is no longer awaiting payment.";
}

interface PayNowButtonProps {
  bookingId: string;
  /** Called after a successful wallet charge, in addition to the global
   * bookings-changed broadcast every booking list/detail page already
   * listens to (e.g. to also refresh a wallet balance shown on the same page). */
  onPaid?: () => void;
  className?: string;
}

/**
 * The one "pay now" action for an approved-but-unpaid booking, reused by
 * every booking list/detail view (renter, broker renter mode, and owner
 * renting another owner's property all render the same underlying
 * components). Charges the existing wallet the same way every other wallet
 * payment in this app does — no separate payment path per role. A
 * successful charge is the only thing that now leads to the Success page —
 * booking creation itself no longer does.
 */
export function PayNowButton({ bookingId, onPaid, className }: PayNowButtonProps) {
  const router = useRouter();
  const { basePath } = useRoleBasePath();
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showInsufficientBalance, setShowInsufficientBalance] = useState(false);

  const handlePayNow = async () => {
    setIsPaying(true);
    setError(null);
    try {
      // Temporary diagnostic logging for the "Booking is not awaiting
      // payment" investigation. Not a behavior change; remove once the root
      // cause is fixed.
      console.log("[wallet-pay-debug][PayNowButton] Pay Now clicked", { bookingId });

      // Re-check the booking's live status right before charging — the
      // status that made this button render can already be stale (see
      // describeNotPayable above), and calling wallet-pay straight off that
      // cached state is exactly what surfaces the backend's raw "Booking is
      // not awaiting payment" error instead of a clear, actionable one.
      const current = await getBookingById(bookingId);
      console.log("[wallet-pay-debug][PayNowButton] booking fetched before payment", {
        id: current.data.id,
        status: current.data.status,
        paymentStatus: current.data.paymentStatus,
        isBookingPayable: isBookingPayable(current.data),
        raw: current.data,
      });
      if (!isBookingPayable(current.data)) {
        notifyBookingsChanged();
        throw new Error(describeNotPayable(current.data));
      }

      const response = await payWithWallet(bookingId);
      if (!response.success) {
        throw new Error(response.message || "Payment failed. Please try again.");
      }
      // The backend is the single source of truth for booking/payment state —
      // this only asks every already-mounted booking view to refetch it, it
      // never marks the booking as paid locally.
      notifyBookingsChanged();
      onPaid?.();
      router.push(`${basePath}/success?bookingId=${encodeURIComponent(bookingId)}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Payment failed. Please try again.";
      // An under-funded wallet never creates a booking or deducts money — the
      // backend rejects the charge outright — so this gets its own actionable
      // dialog instead of the generic inline error text.
      if (isInsufficientBalanceError(message)) {
        setShowInsufficientBalance(true);
      } else {
        setError(message);
      }
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={handlePayNow}
        disabled={isPaying}
        className={
          className ??
          "flex items-center justify-center gap-2 rounded-xl bg-[#1B2A41] py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#243552] disabled:opacity-60 cursor-pointer"
        }
      >
        {isPaying ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Processing…
          </>
        ) : (
          "Pay Now"
        )}
      </button>
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}

      {showInsufficientBalance && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#A64A4A] flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                Insufficient Balance
              </h3>
              <button
                type="button"
                onClick={() => setShowInsufficientBalance(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#5E6470] mb-6">{INSUFFICIENT_BALANCE_MESSAGE}</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowInsufficientBalance(false)}
                className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-[#1A1A1A] hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowInsufficientBalance(false);
                  router.push(`${basePath}/wallet`);
                }}
                className="flex-1 rounded-xl bg-[#1B2A41] py-2.5 text-sm font-bold text-white hover:bg-[#243552] transition-colors cursor-pointer"
              >
                Add Funds
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
