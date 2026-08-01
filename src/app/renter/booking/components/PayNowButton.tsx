"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, AlertTriangle, X } from "lucide-react";
import { payWithWallet } from "@/src/lib/api/payment";
import { ApiError } from "@/src/lib/api/client";
import { getBookingById, type BookingItemResponse } from "@/src/app/renter/booking/bookingService";
import { notifyBookingsChanged } from "@/src/lib/bookingsSync";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
import { piastresToEgp } from "@/src/lib/utils";
import {
  isBookingPayable,
  PAID_PAYMENT_STATUS,
  PENDING_OWNER_APPROVAL_STATUS,
  CANCELLED_STATUS,
} from "@/src/features/bookings/classifyBookings";

// Confirmed live by backend: insufficient-balance failures on wallet-pay
// return a structured body — { error: { code: "INSUFFICIENT_WALLET_BALANCE" },
// data: { requires_top_up, required_amount_piastres, wallet_balance_piastres,
// shortfall_piastres } }. Read these fields directly; never pattern-match the
// error message string.
const INSUFFICIENT_BALANCE_CODE = "INSUFFICIENT_WALLET_BALANCE";

interface InsufficientBalanceData {
  requires_top_up?: boolean;
  required_amount_piastres?: number;
  wallet_balance_piastres?: number;
  shortfall_piastres?: number;
}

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
  onPaid?: () => void;
  className?: string;
}

export function PayNowButton({ bookingId, onPaid, className }: PayNowButtonProps) {
  const router = useRouter();
  const { basePath } = useRoleBasePath();
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shortfallData, setShortfallData] = useState<InsufficientBalanceData | null>(null);

  const handlePayNow = async () => {
    setIsPaying(true);
    setError(null);
    try {
      const current = await getBookingById(bookingId);
      if (!isBookingPayable(current.data)) {
        notifyBookingsChanged();
        throw new Error(describeNotPayable(current.data));
      }

      const response = await payWithWallet(bookingId);
      if (!response.success) {
        throw new Error(response.message || "Payment failed. Please try again.");
      }
      notifyBookingsChanged();
      onPaid?.();
      router.push(`${basePath}/success?bookingId=${encodeURIComponent(bookingId)}`);
    } catch (err) {
      // Structured insufficient-balance failure: read error.code + data fields,
      // never the message string.
      if (err instanceof ApiError) {
        const body = err.data as
          | { error?: { code?: string }; data?: InsufficientBalanceData }
          | undefined;
        if (body?.error?.code === INSUFFICIENT_BALANCE_CODE) {
          setShortfallData(body.data ?? {});
          setIsPaying(false);
          return;
        }
      }
      const message = err instanceof Error ? err.message : "Payment failed. Please try again.";
      setError(message);
    } finally {
      setIsPaying(false);
    }
  };

  const shortfallEgp =
    shortfallData?.shortfall_piastres !== undefined
      ? piastresToEgp(shortfallData.shortfall_piastres)
      : null;
  const balanceEgp =
    shortfallData?.wallet_balance_piastres !== undefined
      ? piastresToEgp(shortfallData.wallet_balance_piastres)
      : null;
  const requiredEgp =
    shortfallData?.required_amount_piastres !== undefined
      ? piastresToEgp(shortfallData.required_amount_piastres)
      : null;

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

      {shortfallData && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#A64A4A] flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                Insufficient Balance
              </h3>
              <button
                type="button"
                onClick={() => setShortfallData(null)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#5E6470] mb-2">
              {balanceEgp !== null && requiredEgp !== null
                ? `Your wallet balance is EGP ${balanceEgp.toLocaleString()}, but this booking requires EGP ${requiredEgp.toLocaleString()}.`
                : "Your wallet balance is insufficient for this booking."}
            </p>
            {shortfallEgp !== null && (
              <p className="text-sm font-bold text-[#1B2A41] mb-6">
                You need EGP {shortfallEgp.toLocaleString()} more to complete this payment.
              </p>
            )}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShortfallData(null)}
                className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-[#1A1A1A] hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShortfallData(null);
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