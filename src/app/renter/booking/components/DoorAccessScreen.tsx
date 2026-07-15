"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import { MOCK_PROPERTIES } from "@/src/constant/property";
import { BookingHeaderTabs } from "./BookingHeaderTabs";
import { DoorPasscodeCard } from "./DoorPasscodeCard";
import { DOOR_CODE_LENGTH, useDoorAccess } from "../hooks/useDoorAccess";
import { useLocationTracking } from "@/src/features/hooks/useLocationTracking";
import { getLocationHistory, LocationData } from "@/src/services/locationService";

// The Google Maps SDK is loaded only by this client-side map component.
const RenterTrackingMap = dynamic(() => import("./RenterTrackingMap"), { ssr: false });

// Replace with GET /api/bookings/active when the endpoint is available
const ACTIVE_STAY_PROPERTY_ID = "villa-azur-hacienda";

interface DoorAccessScreenProps {
  // Simulated device location until live geolocation is wired up — lets each
  // route preview a specific in-range/out-of-range scenario deterministically.
  userLocation?: { lat: number; lng: number };
}

export function DoorAccessScreen({ userLocation }: DoorAccessScreenProps) {
  const router = useRouter();
  const property = useMemo(
    () => MOCK_PROPERTIES.find((p) => p.id === ACTIVE_STAY_PROPERTY_ID),
    []
  );

  // Hook for real-time user location tracking (updates backend PATCH /location)
  const { location: trackedLocation, error: trackingError } = useLocationTracking(!!property);
  const activeUserLocation = userLocation || trackedLocation;

  // Track location history for drawing the trail
  const [history, setHistory] = useState<LocationData[]>([]);

  useEffect(() => {
    if (property) {
      getLocationHistory(50).then((data) => {
        setHistory(data);
      });
    }
  }, [property]);

  // Keep history trail updated as user moves
  useEffect(() => {
    if (activeUserLocation) {
      setHistory((prev) => {
        // Avoid adding duplicate points close to the end of the history
        const last = prev[prev.length - 1];
        if (last && last.lat === activeUserLocation.lat && last.lng === activeUserLocation.lng) {
          return prev;
        }
        return [...prev, activeUserLocation];
      });
    }
  }, [activeUserLocation]);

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
    userLocation: activeUserLocation || undefined,
  });

  const handleSubmitCode = async (pin: string) => {
    const valid = await submitCode(pin);
    if (valid) {
      router.push("/renter/booking/codeUnLock");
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
          <div className="flex flex-col gap-6 max-w-lg mx-auto">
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

            <div className="bg-[#0B1220] rounded-3xl p-5 border border-[#232D42] shadow-xl text-white">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold tracking-wide uppercase text-[#C5A572]">
                  Live Proximity Tracking
                </h3>
                <span className="text-[10px] text-[#7C8698]">
                  Updates automatically
                </span>
              </div>
              
              <RenterTrackingMap
                propertyLocation={property.location}
                userLocation={activeUserLocation}
                unlockRadiusKm={unlockRadiusKm}
                locationHistory={history}
              />
              
              {trackingError && (
                <p className="mt-3 text-xs text-[#F87171] font-medium bg-[#3A1420] px-3 py-2 rounded-xl border border-[#3A1E28]">
                  {trackingError}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

