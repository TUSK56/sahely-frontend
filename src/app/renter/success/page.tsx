"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { Lock } from "lucide-react";
import { FaStar } from "react-icons/fa";
<<<<<<< HEAD
=======
import Sidebar from "@/src/components/layout/sidebar/sidebar";
>>>>>>> cf21964c147f6563e6fa544224f6d5c4bfa994be
import Navbar from "@/src/components/shared/Navbar";
import { MOCK_PROPERTIES } from "@/src/constant/property";
import { formatCurrency, formatShortDate } from "@/src/lib/utils";

const CHECK_IN_TIME = "3:00 PM";
const CHECK_OUT_TIME = "11:00 AM";

function formatDateWithTime(isoString: string, time: string): string {
  if (!isoString) return "—";
  try {
    return `${formatShortDate(new Date(isoString))}, ${time}`;
  } catch {
    return "—";
  }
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

  const propertyId = searchParams.get("propertyId") ?? "1";
  const checkInStr = searchParams.get("checkIn") ?? "";
  const checkOutStr = searchParams.get("checkOut") ?? "";
  const adults = Number(searchParams.get("adults") ?? 1);
  const children = Number(searchParams.get("children") ?? 0);
  const infants = Number(searchParams.get("infants") ?? 0);
  const total = Number(searchParams.get("total") ?? 0);
  const bookingRef = searchParams.get("ref") ?? "SHLY-0000";

  const property =
    MOCK_PROPERTIES.find((p) => p.id === propertyId) ?? MOCK_PROPERTIES[0]!;

  const starsEarned = Math.max(1, Math.floor(total / 2000));

  const guestsLabel = [
    adults > 0 ? `${adults} ${adults === 1 ? "adult" : "adults"}` : "",
    children > 0 ? `${children} ${children === 1 ? "child" : "children"}` : "",
    infants > 0 ? `${infants} ${infants === 1 ? "infant" : "infants"}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  const unitFloor =
    property.unit && property.floorInfo
      ? `${property.unit} · ${property.floorInfo}`
      : "—";

  const rows = [
    { label: "Check-In", value: formatDateWithTime(checkInStr, CHECK_IN_TIME) },
    { label: "Check-out", value: formatDateWithTime(checkOutStr, CHECK_OUT_TIME) },
    { label: "Guests", value: guestsLabel || "1 adult" },
    { label: "Unit · Floor", value: unitFloor },
    { label: "Booking ref", value: bookingRef },
  ];

  return (
    <main className="min-h-screen flex flex-col min-w-0 bg-[#F5F0E8]">
      <Navbar />

        <div className="flex-1 flex items-start justify-center px-4 sm:px-6 py-10 sm:py-14">
          <div className="w-full max-w-[420px] flex flex-col items-center gap-5">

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
                You're All Set!
              </h1>
              <p className="text-sm text-[#5E6470] leading-relaxed">
                Your booking at{" "}
                <span className="font-semibold text-[#1B2A41]">
                  {property.title}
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
                  {total > 0 ? formatCurrency(total, property.currency) : "—"}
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

            {/* Smart lock banner */}
            <div className="w-full flex items-center gap-3 rounded-xl bg-[#1B2A41] px-5 py-3.5">
              <Lock className="w-4 h-4 text-white shrink-0" />
              <p className="text-sm font-semibold text-white">
                Smart lock ready — tap to access your property
              </p>
            </div>

            {/* CTA */}
            <button
              onClick={() => router.push("/renter/booking")}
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
