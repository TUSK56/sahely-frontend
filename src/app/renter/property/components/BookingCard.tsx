"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { formatCurrency } from "@/src/lib/utils";
import { useBooking } from "@/src/features/hooks/useBooking";
import type { Property } from "@/src/types/property";

interface BookingCardProps {
  property: Property;
}

export function BookingCard({ property }: BookingCardProps) {
  const {
    checkIn,
    checkOut,
    guests,
    isSubmitting,
    bookingError,
    bookingSuccess,
    priceBreakdown,
    setCheckIn,
    setCheckOut,
    setGuests,
    handleBook,
  } = useBooking({
    propertyId: property.id,
  });

  const router = useRouter();
  const [guestOpen, setGuestOpen] = useState(false);
  const [dateErrors, setDateErrors] = useState<{ checkIn?: string; checkOut?: string }>({});

  useEffect(() => {
    if (!bookingSuccess) return;
    const params = new URLSearchParams({ propertyId: property.id });
    if (checkIn) params.set("checkIn", checkIn.toISOString().split("T")[0] ?? "");
    if (checkOut) params.set("checkOut", checkOut.toISOString().split("T")[0] ?? "");
    params.set("guests", String(guests));
    router.push(`/renter/payDetails?${params.toString()}`);
  }, [bookingSuccess, router, property.id, checkIn, checkOut, guests]);

  function handleDateChange(field: "checkIn" | "checkOut", value: string) {
    const date = value ? new Date(value) : null;
    if (field === "checkIn") {
      setCheckIn(date);
      setDateErrors((prev) => ({
        ...prev,
        checkIn: date ? undefined : "Please select a check-in date.",
        checkOut:
          checkOut && date && checkOut <= date
            ? "Check-out must be after check-in."
            : undefined,
      }));
    } else {
      setCheckOut(date);
      setDateErrors((prev) => ({
        ...prev,
        checkOut:
          !date
            ? "Please select a check-out date."
            : checkIn && date <= checkIn
            ? "Check-out must be after check-in."
            : undefined,
      }));
    }
  }

  function formatInputDate(date: Date | null): string {
    if (!date) return "";
    return date.toISOString().split("T")[0] ?? "";
  }

  return (
    <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-md">
      {bookingSuccess && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-700">
          <CheckCircle2 size={15} className="shrink-0" />
          Booking confirmed! Redirecting…
        </div>
      )}
      {/* Price */}
      <div className="flex items-baseline gap-1.5">
        <span className="text-xl font-bold text-gray-900">
          {formatCurrency(property.pricePerNight ?? 0, property.currency ?? "EGP")}
        </span>
        <span className="text-sm text-gray-500">/ night</span>
      </div>

      {/* Date pickers */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
            Check‑in
          </label>
          <input
            type="date"
            value={formatInputDate(checkIn)}
            min={new Date().toISOString().split("T")[0]}
            onChange={(e) => handleDateChange("checkIn", e.target.value)}
            className={`w-full rounded-xl border bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 ${dateErrors.checkIn ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-blue-400 focus:ring-blue-100"}`}
          />
          {dateErrors.checkIn && (
            <p className="text-xs text-red-500">{dateErrors.checkIn}</p>
          )}
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
            Check‑out
          </label>
          <input
            type="date"
            value={formatInputDate(checkOut)}
            min={
              checkIn
                ? new Date(checkIn.getTime() + 86_400_000)
                    .toISOString()
                    .split("T")[0]
                : new Date().toISOString().split("T")[0]
            }
            onChange={(e) => handleDateChange("checkOut", e.target.value)}
            className={`w-full rounded-xl border bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 ${dateErrors.checkOut ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-blue-400 focus:ring-blue-100"}`}
          />
          {dateErrors.checkOut && (
            <p className="text-xs text-red-500">{dateErrors.checkOut}</p>
          )}
        </div>
      </div>

      {/* Guests */}
      <div className="space-y-1">
        <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
          Guests
        </label>
        <div className="relative">
          <button
            type="button"
            onClick={() => setGuestOpen((o) => !o)}
            className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          >
            <span>
              {guests} {guests === 1 ? "guest" : "guests"}
            </span>
            <span className="text-gray-400">▾</span>
          </button>

          {guestOpen && (
            <div className="absolute left-0 right-0 top-full z-10 mt-1 rounded-xl border border-gray-100 bg-white p-3 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Guests</span>
                <div className="flex items-center gap-3">
                  <button
                    aria-label="Decrease guests"
                    onClick={() => setGuests(Math.max(1, guests - 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:opacity-40"
                    disabled={guests <= 1}
                  >
                    <Minus size={13} />
                  </button>
                  <span className="w-5 text-center text-sm font-semibold">
                    {guests}
                  </span>
                  <button
                    aria-label="Increase guests"
                    onClick={() =>
                      setGuests(Math.min(property.maxGuests ?? 10, guests + 1))
                    }
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:opacity-40"
                    disabled={guests >= (property.maxGuests ?? 10)}
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>
              <p className="mt-1 text-xs text-gray-400">
                Max {property.maxGuests ?? 10} guests
              </p>
              <button
                onClick={() => setGuestOpen(false)}
                className="mt-2 w-full rounded-lg bg-gray-900 py-1.5 text-xs font-semibold text-white"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>

 

      {/* CTA */}
      <button
        onClick={() => void handleBook(property.id)}
        disabled={isSubmitting}
        className="flex w-full items-center justify-center gap-2 cursor-pointer rounded-xl bg-[#1B2A41] py-3 text-sm font-bold text-white shadow transition hover:bg-[#243552] disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <Loader2 size={15} className="animate-spin" /> Processing…
          </>
        ) : (
          "Book Now"
        )}
      </button>
     {/* Error */}
      {bookingError && (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-600">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{bookingError}</span>
        </div>
      )} 

      {/* Price breakdown — every value is a direct field from POST
          /bookings/calculate (base_amount/vat/security_deposit/total_charged),
          parsed to a number and formatted; nothing here is computed. */}
      {priceBreakdown && (
        <div className="space-y-2 rounded-xl bg-gray-50 p-3 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>
              {formatCurrency(priceBreakdown.pricePerNight, property.currency ?? "EGP")}{" "}
              × {priceBreakdown.nights} night
              {priceBreakdown.nights > 1 ? "s" : ""}
            </span>
            <span>
              {formatCurrency(priceBreakdown.baseAmount, property.currency ?? "EGP")}
            </span>
          </div>

          <div className="flex justify-between text-gray-600">
            <span>VAT</span>
            <span>
              {formatCurrency(priceBreakdown.vat, property.currency ?? "EGP")}
            </span>
          </div>
          {priceBreakdown.securityDeposit > 0 && (
            <div className="flex justify-between text-gray-600">
              <span>Security Deposit</span>
              <span>
                {formatCurrency(priceBreakdown.securityDeposit, property.currency ?? "EGP")}
              </span>
            </div>
          )}
          <div className="flex justify-between border-t border-gray-200 pt-2 font-bold text-gray-900">
            <span>Total</span>
            <span>
              {formatCurrency(priceBreakdown.totalCharged, property.currency ?? "EGP")}
            </span>
          </div>
        </div>
      )}

      <p className="text-center text-xs text-gray-400">
        You won&apos;t be charged yet
      </p>
    </div>
  );
}