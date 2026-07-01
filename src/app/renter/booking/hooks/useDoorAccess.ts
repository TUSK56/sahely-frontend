"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getDoorAccess, verifyDoorAccessCode } from "@/src/services/bookingService";
import type { DoorAccessInfo, DoorLockStatus } from "@/src/types/booking";
import { formatShortDate, getDistanceInKm } from "@/src/lib/utils";

// Approximate current device location until live geolocation is wired up
const DEFAULT_MOCK_USER_LOCATION = { lat: 30.9756, lng: 28.648 };

export const DOOR_CODE_LENGTH = 6;

interface UseDoorAccessOptions {
  propertyId: string;
  propertyLocation: { lat: number; lng: number };
  userLocation?: { lat: number; lng: number };
}

export function useDoorAccess({
  propertyId,
  propertyLocation,
  userLocation = DEFAULT_MOCK_USER_LOCATION,
}: UseDoorAccessOptions) {
  const [access, setAccess] = useState<DoorAccessInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  const fetchAccess = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getDoorAccess(propertyId);
      setAccess(data);
    } catch {
      setLoadError("Couldn't load your door passcode. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [propertyId]);

  useEffect(() => {
    fetchAccess();
  }, [fetchAccess]);

  const distanceKm = useMemo(
    () =>
      getDistanceInKm(
        userLocation.lat,
        userLocation.lng,
        propertyLocation.lat,
        propertyLocation.lng
      ),
    [propertyLocation, userLocation]
  );

  const status: DoorLockStatus | null = useMemo(() => {
    if (!access) return null;
    return distanceKm <= access.unlockRadiusKm ? "unlocked" : "locked";
  }, [access, distanceKm]);

  const copyCode = useCallback(async () => {
    if (!access) return;
    await navigator.clipboard.writeText(access.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [access]);

  // Temporary frontend-only check. Swap the body for the real verify request later —
  // callers only ever see submitCode(pin) => Promise<boolean>, so the UI won't change.
  const submitCode = useCallback(
    async (pin: string): Promise<boolean> => {
      setVerifying(true);
      setPinError(null);
      try {
        const { success } = await verifyDoorAccessCode(propertyId, pin);
        if (!success) {
          setPinError("Incorrect code. Please try again.");
        }
        return success;
      } catch {
        setPinError("Something went wrong verifying your code. Please try again.");
        return false;
      } finally {
        setVerifying(false);
      }
    },
    [propertyId]
  );

  return {
    loading,
    loadError,
    refetch: fetchAccess,
    status,
    code: access?.code ?? "",
    distanceKm,
    unlockRadiusKm: access?.unlockRadiusKm ?? 0,
    checkInLabel: access ? formatShortDate(new Date(access.checkInAt)) : "",
    checkOutLabel: access ? formatShortDate(new Date(access.checkOutAt)) : "",
    copied,
    copyCode,
    verifying,
    pinError,
    submitCode,
  };
}
