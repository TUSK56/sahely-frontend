"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { Lock, Award, Loader2, Sparkles, CheckCircle, AlertCircle } from "lucide-react";
import { FaStar } from "react-icons/fa";
import Navbar from "@/src/components/shared/Navbar";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
import { getPropertyById } from "@/src/app/renter/propertyService";
import type { Property } from "@/src/types/property";
import { formatCurrency, formatShortDate, formatPropertyTime } from "@/src/lib/utils";
import {
  getBookingById,
  useMawsemToken,
  type BookingDetailResponse,
} from "@/src/app/renter/booking/bookingService";
import { ApiError } from "@/src/lib/api/client";

function formatDateWithTime(isoString: string, time: string): string {
  if (!isoString) return "—";
  try {
    return `${formatShortDate(new Date(isoString))}, ${time}`;
  } catch {
    return "—";
  }
}

function formatGuestsFromCount(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return "—";
  return `${count} ${count === 1 ? "guest" : "guests"}`;
}

function formatGuestsFromBreakdown(
  adults: number,
  children: number,
  infants: number
): string {
  const parts = [
    adults > 0 ? `${adults} ${adults === 1 ? "adult" : "adults"}` : "",
    children > 0 ? `${children} ${children === 1 ? "child" : "children"}` : "",
    infants > 0 ? `${infants} ${infants === 1 ? "infant" : "infants"}` : "",
  ].filter(Boolean);
  return parts.join(", ");
}

interface DetailRowProps {
  label: string;
  value: string;
  isLast?: boolean;
}

function DetailRow({ label, value, isLast }: DetailRowProps) {
  return (
    <div
      className={`flex items-center justify-between px-5 py-3.5 ${
        isLast ? "" : "border-b border-gray-100"
      }`}
    >
      <span className="text-sm text-[#9CA3AF]">{label}</span>
      <span className="text-sm font-semibold text-[#1A1A1A] text-right max-w-[55%] truncate">
        {value}
      </span>
    </div>
  );
}

function SuccessPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { basePath } = useRoleBasePath();

  // Legacy rich query-string (fallback only). Primary path is bookingId + fetch.
  const queryPropertyId = searchParams.get("propertyId") ?? "";
  const queryCheckIn = searchParams.get("checkIn") ?? "";
  const queryCheckOut = searchParams.get("checkOut") ?? "";
  const queryAdults = searchParams.get("adults");
  const queryChildren = searchParams.get("children");
  const queryInfants = searchParams.get("infants");
  const queryTotal = searchParams.get("total");
  const queryRef = searchParams.get("ref") ?? "";
  const bookingId = searchParams.get("bookingId") ?? "";

  const [tokenApplied, setTokenApplied] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [tokenSuccessMessage, setTokenSuccessMessage] = useState<string | null>(null);

  const [booking, setBooking] = useState<BookingDetailResponse["data"] | null>(null);
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleApplyMawsemToken = async () => {
    if (!bookingId) return;
    setIsApplying(true);
    setTokenError(null);
    setTokenSuccessMessage(null);
    try {
      const response = await useMawsemToken({ booking_id: bookingId });
      if (response.success) {
        setTokenApplied(true);
        setTokenSuccessMessage(response.message || "MAWSEM Token applied successfully!");
      } else {
        throw new Error(response.message || "Failed to use MAWSEM Token.");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setTokenError(err.message);
      } else {
        setTokenError(err instanceof Error ? err.message : "Failed to use MAWSEM Token. Please try again.");
      }
    } finally {
      setIsApplying(false);
    }
  };

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        let resolvedBooking: BookingDetailResponse["data"] | null = null;

        if (bookingId) {
          const res = await getBookingById(bookingId);

          if (!res.success || !res.data?.id) {
            throw new Error("Could not load this booking. Please try again from My Bookings.");
          }
          if (!active) return;
          resolvedBooking = res.data;
          setBooking(resolvedBooking);
        } else if (!queryPropertyId && !queryCheckIn && !queryRef) {
          // No bookingId and no usable legacy query — nothing to show.
          throw new Error("Missing booking details. Open this page from a completed payment.");
        }

        const propertyIdToFetch =
          resolvedBooking?.propertyId || queryPropertyId || "";

        if (propertyIdToFetch) {
          try {
            const propRes = await getPropertyById(propertyIdToFetch);
            if (active) setProperty(propRes.data ?? null);
          } catch {
            // Property enrichment (unit/floor/times) is optional — booking
            // fields still render. Don't fail the whole page for this.
            if (active) setProperty(null);
          }
        }
      } catch (err) {
        if (!active) return;
        setBooking(null);
        setError(
          err instanceof Error ? err.message : "Failed to load booking details."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [bookingId, queryPropertyId, queryCheckIn, queryRef]);

  // Prefer booking fetch; fall back to legacy query params when present.
  const checkInStr = booking?.checkIn || queryCheckIn;
  const checkOutStr = booking?.checkOut || queryCheckOut;
  const bookingRef = booking?.bookingRef || booking?.reference || queryRef;
  const total =
    booking && booking.totalPrice > 0
      ? booking.totalPrice
      : queryTotal != null && queryTotal !== ""
        ? Number(queryTotal)
        : 0;
  const currency = booking?.currency || property?.currency;
  const propertyTitle =
    booking?.title || property?.title || "";

  const checkInTimeLabel = formatPropertyTime(
    booking?.checkInTime || property?.checkInTime
  );
  const checkOutTimeLabel = formatPropertyTime(
    booking?.checkOutTime || property?.checkOutTime
  );

  // API bookings expose a single `numberOfGuests` — not adults/children/infants.
  // Only use the query breakdown when we did not load a booking (legacy links).
  const guestsLabel = booking
    ? formatGuestsFromCount(booking.numberOfGuests)
    : formatGuestsFromBreakdown(
        Number(queryAdults ?? 0),
        Number(queryChildren ?? 0),
        Number(queryInfants ?? 0)
      ) || "—";

  const unitFloor =
    property?.unit && property?.floorInfo
      ? `${property.unit} · ${property.floorInfo}`
      : property?.unit || property?.floorInfo || "—";

  const starsEarned = Math.max(1, Math.floor((total || 0) / 2000));

  const rows = [
    {
      label: "Check-In",
      value: formatDateWithTime(checkInStr, checkInTimeLabel),
    },
    {
      label: "Check-out",
      value: formatDateWithTime(checkOutStr, checkOutTimeLabel),
    },
    { label: "Guests", value: guestsLabel },
    { label: "Unit · Floor", value: unitFloor },
    { label: "Booking ref", value: bookingRef || "—" },
  ];

  if (loading) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24">
          <Loader2 className="h-8 w-8 animate-spin text-[#C5A572]" />
          <p className="text-sm text-[#5E6470] font-medium">Loading booking details…</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <p className="text-sm font-semibold text-[#1A1A1A]">Couldn’t load your booking</p>
          <p className="text-sm text-[#5E6470] max-w-md">{error}</p>
          <button
            type="button"
            onClick={() => router.push(`${basePath}/booking`)}
            className="mt-2 rounded-xl bg-[#1B2A41] px-5 py-3 text-sm font-bold text-white hover:bg-[#243552] transition cursor-pointer"
          >
            View My Bookings
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col min-w-0 bg-[#F5F0E8]">
      <Navbar />

        <div className="flex-1 flex items-start justify-center px-4 sm:px-6 py-10 sm:py-14">
          <div className="w-full max-w-4xl flex flex-col items-center gap-5">

            {/* Checkmark circle */}
            <div className="w-[88px] h-[88px] rounded-full bg-[#C5A572] flex items-center justify-center shadow-md">
              <svg
                className="w-11 h-11 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            {/* Heading */}
            <div className="text-center space-y-2">
              <h1 className="text-[2rem] font-extrabold text-[#1A1A1A] leading-tight">
                You&apos;re All Set!
              </h1>
              <p className="text-sm text-[#5E6470] leading-relaxed">
                Your booking at{" "}
                <span className="font-semibold text-[#1B2A41]">
                  {propertyTitle || "your stay"}
                </span>{" "}
                is confirmed.
              </p>
            </div>

            {/* Detail card */}
            <div className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {rows.map((row, i) => (
                <DetailRow
                  key={row.label}
                  label={row.label}
                  value={row.value}
                  isLast={i === rows.length - 1}
                />
              ))}

              {/* Total paid — visually heavier row */}
              <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
                <span className="text-[15px] font-bold text-[#1A1A1A]">Total paid</span>
                <span className="text-[15px] font-bold text-[#1A1A1A]">
                  {total > 0 ? formatCurrency(total, currency) : "—"}
                </span>
              </div>
            </div>

            {/* Sahel Stars banner */}
            <div className="w-full flex items-center gap-3 rounded-xl bg-[#C5A572] px-5 py-3.5">
              <FaStar className="w-4 h-4 text-white shrink-0" />
              <p className="text-sm font-semibold text-white">
                You earned {starsEarned} Sahel Stars on this booking!
              </p>
            </div>

            {/* AL MAWSEM Token Section */}
            {bookingId && (
              <div className="w-full bg-[#1B2A41] text-white rounded-2xl border border-white/10 p-5 flex flex-col gap-4 shadow-lg overflow-hidden relative text-left">
                {/* Background glow decorator */}
                <div className="absolute -right-10 -bottom-10 w-32 h-32 rounded-full bg-[#C5A572]/15 blur-xl pointer-events-none" />

                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#C5A572]/15 border border-[#C5A572]/20 flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5 text-[#C9A04A]" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold tracking-wide uppercase text-[#C9A04A]">
                        AL MAWSEM Benefit
                      </h3>
                      <p className="text-[11px] text-white/50 mt-0.5">
                        Redeem a cancellation token for this stay
                      </p>
                    </div>
                  </div>
                  <Sparkles className="w-4 h-4 text-[#C9A04A] animate-pulse" />
                </div>

                <div className="text-xs text-white/80 leading-relaxed font-medium">
                  Use one of your 3 free cancellation tokens to secure full refund flexibility on this booking, regardless of the compound policies.
                </div>

                {tokenError && (
                  <div className="bg-red-950/40 border border-red-500/30 text-red-200 text-xs px-4 py-2.5 rounded-xl flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                    <span>{tokenError}</span>
                  </div>
                )}

                {tokenSuccessMessage && (
                  <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 text-xs px-4 py-2.5 rounded-xl flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{tokenSuccessMessage}</span>
                  </div>
                )}

                {!tokenApplied && !tokenSuccessMessage ? (
                  <button
                    onClick={handleApplyMawsemToken}
                    disabled={isApplying}
                    className="w-full bg-[#C9A04A] hover:bg-[#b08b3e] disabled:opacity-50 text-[#1B2A41] font-bold text-xs py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isApplying ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Applying Token...
                      </>
                    ) : (
                      "Apply Free Cancellation Token"
                    )}
                  </button>
                ) : (
                  <div className="text-center py-2 text-[#C9A04A] text-xs font-bold flex items-center justify-center gap-1.5">
                    <span>✨ Token Applied & Active</span>
                  </div>
                )}
              </div>
            )}

            {/* Smart lock banner */}
            <div className="w-full flex items-center gap-3 rounded-xl bg-[#1B2A41] px-5 py-3.5">
              <Lock className="w-4 h-4 text-white shrink-0" />
              <p className="text-sm font-semibold text-white">
                Smart lock ready — tap to access your property
              </p>
            </div>

            {/* CTA */}
            <button
              onClick={() => router.push(`${basePath}/booking`)}
              className="w-full rounded-xl bg-[#1B2A41] py-4 text-sm font-bold text-white shadow transition hover:bg-[#243552] cursor-pointer"
            >
              View My Bookings
            </button>

          </div>
        </div>
    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1B2A41]" />
      </div>
    }>
      <SuccessPageContent />
    </Suspense>
  );
}
