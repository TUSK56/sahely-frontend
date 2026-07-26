"use client";

import { Loader2, AlertCircle } from "lucide-react";
import { formatCurrency, formatShortDate } from "@/src/lib/utils";
import type { BookingCalculation } from "@/src/types/booking";
import type { Property } from "@/src/types/property";

interface OrderSummaryProps {
  property: Property;
  checkIn: Date | null;
  checkOut: Date | null;
  breakdown: BookingCalculation | null;
  onConfirm: () => void;
  isSubmitting: boolean;
  error?: string | null;
  disableConfirm?: boolean;
}

export function OrderSummary({
  property,
  checkIn,
  checkOut,
  breakdown,
  onConfirm,
  isSubmitting,
  error,
  disableConfirm,
}: OrderSummaryProps) {
  return (
    <>
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-5">
      {/* Title */}
      <h2 className="text-base font-bold text-[#1A1A1A]">Order Summary</h2>

      {/* Dates row */}
<div className="flex items-start gap-4 pb-6 border-b border-gray-100">
          <div className="flex-1 ">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF] mb-0.5">
            Check In
          </p>
          <p className="text-sm font-semibold text-[#1A1A1A]">
            {checkIn ? formatShortDate(checkIn) : "—"}
          </p>
        </div>
        <div className="w-px self-stretch bg-gray-200" />
        <div className="flex-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF] mb-0.5">
            Check Out
          </p>
          <p className="text-sm font-semibold text-[#1A1A1A]">
            {checkOut ? formatShortDate(checkOut) : "—"}
          </p>
        </div>
      </div>
      {breakdown ? (
        <div className="space-y-2.5 text-sm ">
          <div className="flex items-center justify-between px-1 pb-1">
            <span className="text-sm text-[#6B7280] font-medium">{breakdown.nights} night
              {breakdown.nights > 1 ? "s" : ""} . {breakdown.guests} Guests</span>
          </div>

          <div className="flex items-center justify-between text-[#374151]">
            <span>
              {formatCurrency(property.pricePerNight, property.currency)} × {breakdown.nights} night
              {breakdown.nights > 1 ? "s" : ""}
            </span>
            <span>{formatCurrency(breakdown.baseAmount, property.currency)}</span>
          </div>
          <div className="flex items-center justify-between text-[#374151]">
            <span>VAT</span>
            <span>
              {formatCurrency(breakdown.vat, property.currency)}
            </span>
          </div>
          {breakdown.securityDeposit > 0 && (
            <div className="flex items-center justify-between text-[#374151]">
              <span>Security Deposit</span>
              <span>{formatCurrency(breakdown.securityDeposit, property.currency)}</span>
            </div>
          )}
          <div className="flex items-center justify-between font-bold text-[#1A1A1A] border-t border-gray-100 pt-3">
            <span>Total</span>
            <span>
              {formatCurrency(breakdown.totalCharged, property.currency)}
            </span>
          </div>
        </div>
      ) : (
        <p className="text-xs text-[#9CA3AF] text-center py-2">
          Select dates to see price breakdown
        </p>
      )}

      {/* CTA */}
      <button
        onClick={onConfirm}
        disabled={isSubmitting || !breakdown || disableConfirm}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1B2A41]
         py-3.5 text-sm font-bold text-white shadow transition
          hover:bg-[#243552] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <>
            <Loader2 size={15} className="animate-spin" />
            Processing…
          </>
        ) : (
          "Send Booking Request"
        )}
      </button>

      {/* Helper text explaining why the button is disabled — plain text, not
          an alert box; only shown when both dates are picked and the backend
          availability data marked that range unavailable. */}
      {checkIn && checkOut && disableConfirm && (
       <p className="mt-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-center text-xs text-[#B91C1C]">
  These dates are unavailable. Please choose different dates.
</p>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-xs text-red-600">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Fine print */}
      <p className="text-[11px] text-[#9CA3AF] text-center leading-relaxed">
        By clicking Confirm &amp; Pay, you agree to the{" "}
        <span className="text-[#1B2A41] font-medium">Booking Terms</span> and{" "}
        <span className="text-[#1B2A41] font-medium">Refund Policy</span>.
      </p>
     
    </div>
     <p className="text-[11px] text-[#9CA3AF] text-center my-6">
        ✦ Member of Sahely Loyalty Program
      </p>
      </>
  );
}
