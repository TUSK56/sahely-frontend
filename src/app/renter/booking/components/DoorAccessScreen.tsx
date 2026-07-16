"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import { MOCK_PROPERTIES } from "@/src/constant/property";
import { BookingHeaderTabs } from "./BookingHeaderTabs";
import { DoorPasscodeCard } from "./DoorPasscodeCard";
import { DOOR_CODE_LENGTH, useDoorAccess } from "../hooks/useDoorAccess";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";

// Replace with GET /api/bookings/active when the endpoint is available
const ACTIVE_STAY_PROPERTY_ID = "villa-azur-hacienda";

interface DoorAccessScreenProps {
  // Simulated device location until live geolocation is wired up — lets each
  // route preview a specific in-range/out-of-range scenario deterministically.
  userLocation?: { lat: number; lng: number };
}

export function DoorAccessScreen({ userLocation }: DoorAccessScreenProps) {
  const router = useRouter();
  const { basePath } = useRoleBasePath();
  const property = useMemo(
    () => MOCK_PROPERTIES.find((p) => p.id === ACTIVE_STAY_PROPERTY_ID),
    []
  );

  const {
    loading,
    loadError,
    status,
    code,
    distanceKm,
    unlockRadiusKm,
    checkInLabel,
    checkOutLabel,
    copied,
    copyCode,
    verifying,
    pinError,
    submitCode,
    refetch,
  } = useDoorAccess({
    propertyId: ACTIVE_STAY_PROPERTY_ID,
    propertyLocation: property?.location ?? { lat: 0, lng: 0 },
    userLocation,
  });

  const handleSubmitCode = async (pin: string) => {
    const valid = await submitCode(pin);
    if (valid) {
      router.push(`${basePath}/booking/codeUnLock`);
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#F5F0E8] ">
      <Navbar />

      <div className=" px-4 sm:px-6 lg:px-8 pb-10 pt-5">
        <BookingHeaderTabs activeTabLabel="Active" />

        {!property ? (
          <div className="flex items-center justify-center py-24 text-sm text-[#5E6470]">
            No active stay found.
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="h-6 w-6 animate-spin text-[#C5A572]" />
          </div>
        ) : loadError || status === null ? (
          <div className="flex flex-col items-center gap-3 py-24 text-center">
            <p className="text-sm text-[#DC2626]">{loadError}</p>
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
            propertyName={property.title}
            distanceKm={distanceKm}
            unlockRadiusKm={unlockRadiusKm}
            code={code}
            checkInLabel={checkInLabel}
            checkOutLabel={checkOutLabel}
            copied={copied}
            onCopyCode={copyCode}
            pinLength={DOOR_CODE_LENGTH}
            verifying={verifying}
            pinError={pinError}
            onSubmitCode={handleSubmitCode}
            onBack={() => router.back()}
          />
        )}
      </div>
    </main>
  );
}
