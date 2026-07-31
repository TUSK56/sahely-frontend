"use client";

import { useRouter } from "next/navigation";
import { Wifi, Waves, Umbrella, CheckCircle2 } from "lucide-react";
import { MdLockOutline } from "react-icons/md";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
import { useCurrency } from "@/src/features/context/CurrencyContext";

export interface PastStay {
  id: string;
  propertyName: string;
  location: string;
  image: string;
  bookingNumber: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  nights: number;
  pricePerNight: number;
  cleaningPlusVat: number;
  included: string[];
}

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
  const { formatPrice } = useCurrency();
  const subtotal = stay.pricePerNight * stay.nights;
  const total = subtotal + stay.cleaningPlusVat;

  const handleBookAgain = () => {
    onBookAgain?.();
    router.push(`${basePath}/booking`);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm overflow-hidden">
      {/* Hero image */}
      <div className="relative w-full" style={{ height: 220 }}>
        <img
          src={stay.image}
          alt={stay.propertyName}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A41]/80 via-[#1B2A41]/10 to-transparent" />
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold text-[#1A1A1A] shadow-sm backdrop-blur-sm">
          PAST STAY
        </span>
        <div className="absolute inset-x-0 bottom-0 px-5 py-4">
          <h2 className="text-white font-bold text-xl leading-tight drop-shadow">
            {stay.propertyName}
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
                <p className="text-sm font-semibold text-[#1A1A1A] mt-0.5">{stay.checkIn}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF]">
                  Check-out
                </p>
                <p className="text-sm font-semibold text-[#1A1A1A] mt-0.5">{stay.checkOut}</p>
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

        <div className="border-t border-[#EDEBE6]" />

        {/* What was included */}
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

        <div className="border-t border-[#EDEBE6]" />

        {/* Price summary */}
        <div>
          <h3 className="text-[#1A1A1A] font-bold text-sm mb-3">Price Summary</h3>
          <div className="flex flex-col gap-2 rounded-xl border border-[#EDEBE6] px-4 py-3">
            <div className="flex items-center justify-between text-sm py-1">
              <span className="text-[#5E6470]">
                {formatPrice(stay.pricePerNight)} x {stay.nights} nights
              </span>
              <span className="text-[#1A1A1A] font-medium">{formatPrice(subtotal)}</span>
            </div>
            <div className="border-t border-[#EDEBE6]" />
            <div className="flex items-center justify-between text-sm py-1">
              <span className="text-[#5E6470]">Cleaning + VAT</span>
              <span className="text-[#1A1A1A] font-medium">
                {formatPrice(stay.cleaningPlusVat)}
              </span>
            </div>
            <div className="border-t border-[#EDEBE6] flex items-start justify-between pt-3">
              <span className="text-[#1A1A1A] font-semibold text-sm">Total Paid</span>
              <div className="text-right">
                <p className="text-[#1A1A1A] font-bold text-sm">{formatPrice(total)}</p>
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
