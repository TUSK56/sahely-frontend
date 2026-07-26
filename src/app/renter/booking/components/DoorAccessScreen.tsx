"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, MapPin } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import { BookingHeaderTabs } from "./BookingHeaderTabs";
import { DoorPasscodeCard } from "./DoorPasscodeCard";
import { useDoorAccess } from "../hooks/useDoorAccess";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";

function DoorAccessScreenInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { basePath } = useRoleBasePath();
  const bookingId = searchParams.get("bookingId");

  const {
    loading,
    loadError,
    geoError,
    status,
    pin,
    instructions,
    distanceKm,
    propertyName,
    checkInLabel,
    checkOutLabel,
    copied,
    copyCode,
    refetch,
  } = useDoorAccess({ bookingId });

  const handleGetDirections = () => {
    // Open Google Maps with the property's general direction using property name search
    const query = encodeURIComponent(propertyName || "property");
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, "_blank");
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#F5F0E8] ">
      <Navbar />

      <div className=" px-4 sm:px-6 lg:px-8 pb-10 pt-5">
        <BookingHeaderTabs activeTabLabel="Active" />

        {!bookingId ? (
          <div className="flex flex-col items-center gap-3 py-24 text-center">
            <p className="text-sm text-[#5E6470]">
              No booking specified. Please go back and select a booking.
            </p>
            <button
              onClick={() => router.push(`${basePath}/booking`)}
              className="cursor-pointer rounded-xl border border-[#EDEBE6] px-4 py-2 text-xs font-semibold text-[#1B2A41] transition-colors hover:border-[#1B2A41]"
            >
              Back to Bookings
            </button>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="h-6 w-6 animate-spin text-[#C5A572]" />
          </div>
        ) : geoError ? (
          /* ---- Geolocation error state ---- */
          <div className="flex flex-col items-center gap-4 py-24 text-center px-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF2F2] border border-[#FECACA]">
              <MapPin className="h-6 w-6 text-[#DC2626]" />
            </div>
            <h3 className="text-base font-bold text-[#1B2A41]">
              {geoError === "denied"
                ? "Location Access Required"
                : geoError === "unsupported"
                ? "Location Not Supported"
                : "Location Unavailable"}
            </h3>
            <p className="text-sm text-[#5E6470] max-w-xs leading-relaxed">
              {loadError}
            </p>
            {geoError !== "unsupported" && (
              <button
                onClick={refetch}
                className="cursor-pointer rounded-xl border border-[#EDEBE6] px-5 py-2.5 text-xs font-semibold text-[#1B2A41] transition-colors hover:border-[#1B2A41]"
              >
                Try again
              </button>
            )}
          </div>
        ) : loadError || status === null ? (
          /* ---- API error state (404 / network / etc.) ---- */
          <div className="flex flex-col items-center gap-3 py-24 text-center px-6">
            <p className="text-sm text-[#DC2626] max-w-sm leading-relaxed">{loadError}</p>
            <button
              onClick={refetch}
              className="cursor-pointer rounded-xl border border-[#EDEBE6] px-4 py-2 text-xs font-semibold text-[#1B2A41] transition-colors hover:border-[#1B2A41]"
            >
              Try again
            </button>
          </div>
        ) : (
          <DoorPasscodeCard
            status={status}
            propertyName={propertyName || "Your Stay"}
            distanceKm={distanceKm}
            pin={pin}
            instructions={instructions}
            checkInLabel={checkInLabel}
            checkOutLabel={checkOutLabel}
            copied={copied}
            onCopyCode={copyCode}
            onGetDirections={handleGetDirections}
            onBack={() => router.back()}
          />
        )}
      </div>
    </main>
  );
}

export function DoorAccessScreen() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
          <Navbar />
          <div className="flex items-center justify-center py-24">
            <Loader2 className="h-6 w-6 animate-spin text-[#C5A572]" />
          </div>
        </main>
      }
    >
      <DoorAccessScreenInner />
    </Suspense>
  );
}
