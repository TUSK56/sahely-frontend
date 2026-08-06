"use client";

import { useRouter } from "next/navigation";
import { Wifi, Waves, Umbrella, CheckCircle2 } from "lucide-react";
import { MdLockOutline } from "react-icons/md";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";

export interface PastStay {
  id: string;
  propertyId: string;
  title: string;
  location: string;
  // null (not a stock-photo URL) when neither the property nor the booking
  // has an image — the card shows a placeholder instead of inventing one.
  image: string | null;
  bookingNumber: string;
  checkInDate: string;
  checkOutDate: string;
  // Real check-in/check-out time label from the booking detail endpoint
  // (e.g. "2:00 PM"), when available — undefined falls back to the
  // component's own generic default rather than inventing a specific time.
  checkInTime?: string;
  checkOutTime?: string;
  guests: string;
  nights: number;
  pricePerNight: number;
  cleaningPlusVat: number;
  included: string[];
}

// Only shown when the booking detail endpoint hasn't returned a real
// checkInTime/checkOutTime — matches the same "—" convention StayInfoPanel
// already uses for a missing time, instead of inventing a specific one.
const MISSING_TIME_LABEL = "—";

const INCLUDED_ICONS: Record<string, React.ReactNode> = {
  Pool: <Waves className="w-3.5 h-3.5 text-[#5E6470]" />,
  WiFi: <Wifi className="w-3.5 h-3.5 text-[#5E6470]" />,
  "Beach Access": <Umbrella className="w-3.5 h-3.5 text-[#5E6470]" />,
  "Smart Lock": <MdLockOutline className="w-3.5 h-3.5 text-[#5E6470]" />,
  "Pets OK": <span className="w-1.5 h-1.5 rounded-full bg-green-500" />,
};

interface PastStayCardProps {
  stay: PastStay;
  onBookAgain?: () => void;
}

export function PastStayCard({ stay, onBookAgain }: PastStayCardProps) {
  const router = useRouter();
  const { basePath } = useRoleBasePath();
  const subtotal = stay.pricePerNight * stay.nights;
  const total = subtotal + stay.cleaningPlusVat;

  const checkInLabel = `${new Date(stay.checkInDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })}, ${stay.checkInTime || MISSING_TIME_LABEL}`;
  const checkOutLabel = `${new Date(stay.checkOutDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })}, ${stay.checkOutTime || MISSING_TIME_LABEL}`;

  const handleBookAgain = () => {
    onBookAgain?.();
    router.push(`${basePath}/booking`);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm overflow-hidden">
      {/* Hero image */}
      <div className="relative w-full" style={{ height: 220 }}>
        {stay.image ? (
          <img
            src={stay.image}
            alt={stay.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[#EAEAEA] text-[#B8BCC4]">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A41]/80 via-[#1B2A41]/10 to-transparent" />
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold text-[#1A1A1A] shadow-sm backdrop-blur-sm">
          PAST STAY
        </span>
        <div className="absolute inset-x-0 bottom-0 px-5 py-4">
          <h2 className="text-white font-bold text-xl leading-tight drop-shadow">
            {stay.title}
          </h2>
          <p className="text-white/70 text-sm mt-0.5">{stay.location}</p>
        </div>
      </div>

      <div className="p-5 flex flex-col gap-5">
        {/* Reservation details */}
        <div>
          <h3 className="text-[#1A1A1A] font-bold text-sm mb-3">Reservation Details</h3>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF]">
                  Booking Number
                </p>
                <p className="text-sm font-semibold text-[#1A1A1A] mt-0.5">{stay.bookingNumber}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF]">
                  Guests
                </p>
                <p className="text-sm font-semibold text-[#1A1A1A] mt-0.5">{stay.guests}</p>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF]">
                  Check-in
                </p>
                <p className="text-sm font-semibold text-[#1A1A1A] mt-0.5">{checkInLabel}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF]">
                  Check-out
                </p>
                <p className="text-sm font-semibold text-[#1A1A1A] mt-0.5">{checkOutLabel}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF]">
                  Duration
                </p>
                <p className="text-sm font-semibold text-[#1A1A1A] mt-0.5">{stay.nights} Nights</p>
              </div>
            </div>
          </div>
        </div>

        {stay.included.length > 0 && (
          <>
            <div className="border-t border-[#EDEBE6]" />

            {/* What was included — sourced from the property's own real
                amenities; the section simply doesn't render when the
                property has none on record, rather than showing invented
                ones. */}
            <div>
              <h3 className="text-[#1A1A1A] font-bold text-sm mb-3">What was Included</h3>
              <div className="flex flex-wrap gap-2">
                {stay.included.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1A1A1A] px-3 py-1.5 rounded-full border border-gray-300 shadow-sm"
                  >
                    {INCLUDED_ICONS[item]}
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="border-t border-[#EDEBE6]" />

        {/* Price summary */}
        <div>
          <h3 className="text-[#1A1A1A] font-bold text-sm mb-3">Price Summary</h3>
          <div className="flex flex-col gap-2 rounded-xl border border-[#EDEBE6] px-4 py-3">
            <div className="flex items-center justify-between text-sm py-1">
              <span className="text-[#5E6470]">
                EGP {stay.pricePerNight.toLocaleString()} x {stay.nights} nights
              </span>
              <span className="text-[#1A1A1A] font-medium">{subtotal.toLocaleString()}</span>
            </div>
            <div className="border-t border-[#EDEBE6]" />
            <div className="flex items-center justify-between text-sm py-1">
              <span className="text-[#5E6470]">Cleaning + VAT</span>
              <span className="text-[#1A1A1A] font-medium">
                {stay.cleaningPlusVat.toLocaleString()}
              </span>
            </div>
            <div className="border-t border-[#EDEBE6] flex items-start justify-between pt-3">
              <span className="text-[#1A1A1A] font-semibold text-sm">Total Paid</span>
              <div className="text-right">
                <p className="text-[#1A1A1A] font-bold text-sm">EGP {total.toLocaleString()}</p>
                <p className="flex items-center justify-end gap-1 text-[11px] font-medium text-[#22C55E] mt-0.5">
                  <CheckCircle2 className="w-3 h-3" />
                  Payment Successful
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Book again */}
        <button
          onClick={handleBookAgain}
          className="w-full rounded-full bg-[#1B2A41] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#243652] cursor-pointer"
        >
          Book Again
        </button>
      </div>
    </div>
  );
}
