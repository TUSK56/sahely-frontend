"use client";

import { useState, useCallback, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Minus, Plus, Loader2, AlertCircle } from "lucide-react";

import Navbar from "@/src/components/shared/Navbar";
import { OrderSummary } from "./components/OrderSummary";
import { useBooking } from "@/src/features/hooks/useBooking";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
import { getPropertyById, getPropertyAvailability } from "@/src/app/renter/propertyService";
import type { Property } from "@/src/types/property";
import { cn, toDateOnlyString } from "@/src/lib/utils";
import { useCurrency } from "@/src/features/context/CurrencyContext";
import { FaUserFriends } from "react-icons/fa";
/* Calendar helpers  */

function startOfMonth(year: number, month: number) {
  return new Date(year, month, 1);
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isInRange(date: Date, from: Date | null, to: Date | null) {
  if (!from || !to) return false;
  const t = date.getTime();
  return t > from.getTime() && t < to.getTime();
}

const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/* Calendar component ─ */

interface CalendarProps {
  checkIn: Date | null;
  checkOut: Date | null;
  onSelectDate: (date: Date) => void;
}
function PlanCalendar({ checkIn, checkOut, onSelectDate }: CalendarProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const firstDayOfWeek = startOfMonth(viewYear, viewMonth).getDay();
  const totalDays = daysInMonth(viewYear, viewMonth);

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  }

  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  }

  const cells: (Date | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => new Date(viewYear, viewMonth, i + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div>
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prevMonth}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-4 h-4 text-[#5E6470]" />
        </button>
        <span className="text-sm font-semibold text-[#1A1A1A]">
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>
        <button
          onClick={nextMonth}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Next month"
        >
          <ChevronRight className="w-4 h-4 text-[#5E6470]" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_LABELS.map((d) => (
          <div key={d} className="text-center text-[11px] font-bold text-[#9CA3AF] py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Date grid */}
   <div className="grid grid-cols-7 gap-x-1 gap-y-3">
  {cells.map((date, idx) => {
    if (!date)
      return (
        <div
          key={`empty-${idx}`}
          className="flex h-9 items-center justify-center"
        />
      );

    const isPast = date < today;
    const isStart = checkIn ? isSameDay(date, checkIn) : false;
    const isEnd = checkOut ? isSameDay(date, checkOut) : false;
    const inRange = isInRange(date, checkIn, checkOut);
    const isSelected = isStart || isEnd;

    return (
      <div
        key={date.toISOString()}
        className="flex items-center justify-center"
      >
        <button
          onClick={() => !isPast && onSelectDate(date)}
          disabled={isPast}
          className={cn(
            "flex h-9 w-9 items-center justify-center  text-sm font-medium transition-colors duration-200",
            isPast &&
              "cursor-not-allowed text-[#D1D5DB]",
            !isPast &&
              isSelected &&
              "bg-[#1B2A41] text-white shadow-md",
            !isPast &&
              !isSelected &&
              inRange &&
              "bg-[#E2DCCB] text-[#1B2A41]",
            !isPast &&
              !isSelected &&
              !inRange &&
              "cursor-pointer text-[#374151] hover:bg-[#F3F4F6]"
          )}
        >
          {date.getDate()}
        </button>
      </div>
    );
  })}
</div>
    </div>
  );
}

/* GuestRow component  */

interface GuestRowProps {
  label: string;
  subtitle?: string;
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
  decrementDisabled?: boolean;
  incrementDisabled?: boolean;
}

function GuestRow({
  label,
  subtitle,
  value,
  onDecrement,
  onIncrement,
  decrementDisabled,
  incrementDisabled,
}: GuestRowProps) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
      <div>
        <p className="text-sm font-semibold text-[#1A1A1A]">{label}</p>
        {subtitle && <p className="text-xs text-[#9CA3AF] mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-5">
        <button
          onClick={onDecrement}
          disabled={decrementDisabled}
          aria-label={`Decrease ${label}`}
          className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-400 bg-white text-[#374151] hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="w-5 text-center text-sm font-bold text-[#1A1A1A]">{value}</span>
        <button
          onClick={onIncrement}
          disabled={incrementDisabled}
          aria-label={`Increase ${label}`}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-[#1B2A41] text-white hover:bg-[#243552] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

/* Shared card wrapper  */

function SectionCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm", className)}>
      {children}
    </div>
  );
}

/* Main page ─ */

function PayDetailsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { basePath } = useRoleBasePath();
  const { formatPrice } = useCurrency();

  const propertyId = searchParams.get("propertyId") ?? "";

  const [property, setProperty] = useState<Property | null>(null);
  const [loadingProperty, setLoadingProperty] = useState(true);
  const [propertyError, setPropertyError] = useState<string | null>(null);
  const [blockedDates, setBlockedDates] = useState<{ date: string; reason: string; booking_id: string }[]>([]);

  useEffect(() => {
    async function loadProperty() {
      if (!propertyId) {
        setPropertyError("No property selected.");
        setLoadingProperty(false);
        return;
      }
      try {
        setLoadingProperty(true);
        setPropertyError(null);
        const res = await getPropertyById(propertyId);
        if (res.data) {
          setProperty(res.data);
        } else {
          throw new Error("No data returned");
        }
      } catch (err) {
        console.error("Failed to load property details:", err);
        setPropertyError("Failed to load property details. Please try again.");
      } finally {
        setLoadingProperty(false);
      }
    }

    loadProperty();
  }, [propertyId]);

  // Drives the per-selected-date availability alert next to the calendar
  // (below) instead of a generic "available today" banner.
  useEffect(() => {
    async function loadAvailability() {
      if (!propertyId) return;
      try {
        const res = await getPropertyAvailability(propertyId);
        setBlockedDates(res.data?.blocked_dates ?? []);
      } catch (err) {
        console.error("Failed to load property availability:", err);
      }
    }

    loadAvailability();
  }, [propertyId]);

  const {
    checkIn,
    checkOut,
    adults,
    children,
    infants,
    isSubmitting,
    bookingError,
    bookingSuccess,
    bookingResponse,
    priceBreakdown,
    setCheckIn,
    setCheckOut,
    setAdults,
    setChildren,
    setInfants,
    handleBook,
  } = useBooking({
    propertyId: property?.id ?? propertyId,
  });

  // Bookings require owner approval before anything is charged — a booking
  // request no longer means "done," so this goes to My Bookings (where the
  // new request shows up with a PENDING badge) instead of the payment
  // Success page. Success is now reached only from a successful Pay Now
  // (see PayNowButton), once the booking has actually been paid for.
  useEffect(() => {
    if (!bookingSuccess || !bookingResponse) return;
    const params = new URLSearchParams({
      requestSent: "1",
      ref: bookingResponse.bookingRef,
    });
    router.push(`${basePath}/booking?${params.toString()}`);
  }, [bookingSuccess, bookingResponse, router, basePath]);

  const [selectingCheckOut, setSelectingCheckOut] = useState(false);

  const handleSelectDate = useCallback(
    (date: Date) => {
      if (!selectingCheckOut) {
        setCheckIn(date);
        setCheckOut(null);
        setSelectingCheckOut(true);
      } else {
        if (checkIn && date <= checkIn) {
          setCheckIn(date);
          setCheckOut(null);
        } else {
          setCheckOut(date);
          setSelectingCheckOut(false);
        }
      }
    },
    [selectingCheckOut, checkIn, setCheckIn, setCheckOut]
  );

  const totalAdultChildren = adults + children;
  const capacityExceeded = property ? totalAdultChildren > property.maxGuests : false;
  const noGuestsSelected = totalAdultChildren <= 0;
  // Purely derived from current state — no click/dismiss state needed: it
  // appears the instant both dates are picked with zero guests, and
  // disappears the instant a guest is added or a date is cleared.
  const showNoGuestsAlert = Boolean(checkIn && checkOut && noGuestsSelected);

  // Single source of truth for "is this property available for the
  // selected dates" — checked against the real blocked-date list once both
  // dates are picked (a night is booked out if any date from check-in up to,
  // but not including, check-out shows up in `blockedDates`).
  const selectedRangeUnavailable =
    checkIn && checkOut
      ? blockedDates.some((blocked) => {
          const checkInStr = toDateOnlyString(checkIn);
          const checkOutStr = toDateOnlyString(checkOut);
          return blocked.date >= checkInStr && blocked.date < checkOutStr;
        })
      : false;

  // The Confirm button is already disabled (via disableConfirm below)
  // whenever the range is unavailable or no guests are selected, so this
  // can never actually fire in either of those states.
  function handleConfirm() {
    if (!property || selectedRangeUnavailable || noGuestsSelected) return;
    void handleBook(property.id);
  }

  if (loadingProperty) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex flex-1 items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-[#C5A572]" />
        </div>
      </main>
    );
  }

  if (propertyError || !property) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-[#5E6470] text-sm">
          <AlertCircle className="h-6 w-6 text-red-500" />
          {propertyError || "Property not found."}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col min-w-0 bg-[#F5F0E8]">
      <Navbar />

        <div className="px-3 sm:px-5 lg:px-6 py-5 w-full max-w-[1000px] mx-auto space-y-4">
            <h1 className="text-2xl font-bold text-[#1A1A1A] mb-4">Plan Your Stay</h1>

          {/* ── Row 1: Plan Your Stay — property card ─ */}
          <SectionCard>
            <div className="flex items-center gap-4">
              {property.images[0] ? (
                <img
                  src={property.images[0]}
                  alt={property.title}
                  className="w-20 h-16 sm:w-24 sm:h-18 rounded-xl object-cover shrink-0"
                />
              ) : (
                <div className="w-20 h-16 sm:w-24 sm:h-18 rounded-xl bg-gray-100 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1A1A1A] truncate mb-1">{property.title}</p>
                
              <p className="text-xs font-normal text-[#9CA3AF]">
  {formatPrice(property.pricePerNight)} / night
</p>
              </div>
            </div>
          </SectionCard>

          {/* ── Row 2: Calendar */}
          <SectionCard>
            <PlanCalendar
              checkIn={checkIn}
              checkOut={checkOut}
              onSelectDate={handleSelectDate}
            />
            {selectingCheckOut && (
              <p className="mt-3 text-xs text-[#9CA3AF] text-center">
                Now select your check-out date
              </p>
            )}
          </SectionCard>

          {/* ── Row 3: Guests ─ */}
          <SectionCard>
                <GuestRow
              label="Adults"
              subtitle="Age 16+"
              value={adults}
              onDecrement={() => setAdults(Math.max(0, adults - 1))}
              onIncrement={() => setAdults(adults + 1)}
              decrementDisabled={adults <= 0}
              incrementDisabled={totalAdultChildren >= property.maxGuests}
            />
            <GuestRow
              label="Children"
              subtitle="Age 2-17"
              value={children}
              onDecrement={() => setChildren(Math.max(0, children - 1))}
              onIncrement={() => setChildren(children + 1)}
              decrementDisabled={children <= 0}
              incrementDisabled={totalAdultChildren >= property.maxGuests}
            />
            <GuestRow
              label="Infants"
              subtitle="under 2 "
              value={infants}
              onDecrement={() => setInfants(Math.max(0, infants - 1))}
              onIncrement={() => setInfants(infants + 1)}
              decrementDisabled={infants <= 0}
            />

            {showNoGuestsAlert && (
              <div className="flex items-center gap-2 mt-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5">
                <FaUserFriends  className="w-3.5 h-3.5 shrink-0 text-[#C5A572]" />
                <span className="text-xs font-semibold text-[#C5A572]">Please select at least 1 guest to continue.</span>
              </div>
            )}

            {/* Guest summary sentence */}
            {(adults + children + infants) > 0 && (
              <div className="flex items-center gap-2 mt-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5">
                <FaUserFriends  className="w-3.5 h-3.5 shrink-0 text-[#C5A572]" />
                <p className="text-xs font-semibold text-[#C5A572]">
                  {adults + children + infants}{" "}
                  {adults + children + infants === 1 ? "guest" : "guests"} ·{" "}
                  {adults} {adults === 1 ? "adult" : "adults"}
                  {children > 0 && `, ${children} ${children === 1 ? "child" : "children"}`}
                  {infants > 0 && `, ${infants} ${infants === 1 ? "infant" : "infants"}`}
                  {" "}— the host is notified of your party size
                </p>
              </div>
            )}

            {capacityExceeded && (
              <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border  border-amber-200 px-4 py-3 mt-4 text-xs text-amber-700">
                <FaUserFriends  className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                <span>
                  {adults} {adults === 1 ? "adult" : "adults"}
                  {children > 0 && `, ${children} ${children === 1 ? "child" : "children"}`}
                  {infants > 0 && `, ${infants} ${infants === 1 ? "infant" : "infants"}`}
                  {" "}exceeds the limit of your party size
                </span>
              </div>
            )}
          </SectionCard>

          {/* ── Row 4: Order Summary  */}
          <OrderSummary
            property={property}
            checkIn={checkIn}
            checkOut={checkOut}
            breakdown={priceBreakdown}
            onConfirm={handleConfirm}
            isSubmitting={isSubmitting}
            error={bookingError}
            disableConfirm={selectedRangeUnavailable || noGuestsSelected}
          />

        </div>
    </main>
  );
}

export default function PayDetailsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1B2A41]" />
      </div>
    }>
      <PayDetailsPageContent />
    </Suspense>
  );
}
