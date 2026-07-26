"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getSmartLockPin, getBookingById, type SmartLockPinResponse } from "@/src/app/renter/booking/bookingService";
import type { DoorAccessInfo, DoorLockStatus, GeoErrorKind } from "@/src/types/booking";
import { formatShortDate } from "@/src/lib/utils";

/** Seconds between GPS+API re-polls while the code is locked. */
const POLL_INTERVAL_MS = 45_000;

// ---------------------------------------------------------------------------
// Geolocation helpers
// ---------------------------------------------------------------------------

interface GeoResult {
  lat: number;
  lng: number;
}

function classifyGeoError(err: GeolocationPositionError): GeoErrorKind {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return "denied";
    case err.POSITION_UNAVAILABLE:
      return "unavailable";
    case err.TIMEOUT:
      return "timeout";
    default:
      return "unavailable";
  }
}

function getCurrentPosition(): Promise<GeoResult> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: false, timeout: 8_000, maximumAge: 60_000 }
    );
  });
}

async function checkGeolocationPermission(): Promise<PermissionState | null> {
  if (typeof window === "undefined" || !navigator.permissions?.query) {
    return null;
  }
  try {
    const result = await navigator.permissions.query({ name: "geolocation" as PermissionName });
    return result.state;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

interface UseDoorAccessOptions {
  /** The booking ID whose smart-lock code to fetch. */
  bookingId: string | null;
}

export function useDoorAccess({ bookingId }: UseDoorAccessOptions) {
  // Data returned from a SUCCESSFUL API response (HTTP 2xx).
  const [access, setAccess] = useState<DoorAccessInfo | null>(null);
  const [loading, setLoading] = useState(true);
  /** Human-readable error message (from the backend or generated locally). */
  const [loadError, setLoadError] = useState<string | null>(null);
  /** Geolocation-specific error type — drives the specialised permission-denied UI. */
  const [geoError, setGeoError] = useState<GeoErrorKind | null>(null);
  const [copied, setCopied] = useState(false);
  /** Property name sourced from the booking detail. */
  const [propertyName, setPropertyName] = useState<string>("");
  /** Checkout date from booking detail as fallback for display. */
  const [bookingCheckOut, setBookingCheckOut] = useState<string>("");

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const unmountedRef = useRef(false);

  // ------ core fetch ------
  const fetchAccess = useCallback(async () => {
    if (!bookingId) {
      setLoadError("No booking specified.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);
    setGeoError(null);

    // 1. Geolocation ---------------------------------------------------
    if (!navigator.geolocation) {
      setGeoError("unsupported");
      setLoadError("Your browser does not support geolocation.");
      setLoading(false);
      return;
    }

    const permState = await checkGeolocationPermission();
    if (permState === "denied") {
      setGeoError("denied");
      setLoadError(
        "Location access is blocked. Please enable location permissions for this site in your browser settings and try again."
      );
      setLoading(false);
      return;
    }

    let coords: GeoResult;
    try {
      coords = await getCurrentPosition();
    } catch (err) {
      const kind = classifyGeoError(err as GeolocationPositionError);
      setGeoError(kind);
      setLoadError(
        kind === "denied"
          ? "Location access is blocked. Please enable location permissions for this site in your browser settings and try again."
          : kind === "timeout"
          ? "Could not determine your location in time. Please try again."
          : "Unable to determine your location. Please try again."
      );
      setLoading(false);
      return;
    }

    if (unmountedRef.current) return;

    // 2. Fetch booking detail for property name & fallback checkout ----
    try {
      const detail = await getBookingById(bookingId);
      if (!unmountedRef.current) {
        setPropertyName(detail.data.propertyName || "");
        setBookingCheckOut(detail.data.checkOut || "");
      }
    } catch {
      // Non-critical — we still proceed without a property name.
    }

    if (unmountedRef.current) return;

    // 3. Smart Lock PIN API call ---------------------------------------
    try {
      const res = (await getSmartLockPin(
        bookingId,
        coords.lat,
        coords.lng
      )) as unknown as SmartLockPinResponse;

      if (unmountedRef.current) return;

      const data = res?.data;

      if (!data || typeof data.pin !== "string") {
        throw new Error("Unexpected response from the server.");
      }

      setAccess({
        bookingId: data.booking_id ?? bookingId,
        pin: data.pin ?? "",
        validFrom: data.valid_from ?? "",
        validUntil: data.valid_until ?? "",
        distanceMeters: typeof data.distance_meters === "number" ? data.distance_meters : 0,
        instructions: data.instructions ?? "",
      });
      setLoadError(null);
    } catch (err: unknown) {
      if (unmountedRef.current) return;

      // Surface the backend's error.message verbatim — it's already
      // user-appropriate for both "no smart lock configured" and "code not
      // generated yet" (confirmed via live Postman testing).
      const apiErr = err as { data?: { error?: { message?: string } }; message?: string };
      const backendMessage =
        apiErr?.data?.error?.message ?? apiErr?.message ?? "Something went wrong. Please try again.";

      setLoadError(backendMessage);
      setAccess(null);
    } finally {
      if (!unmountedRef.current) setLoading(false);
    }
  }, [bookingId]);

  // ------ initial load ------
  useEffect(() => {
    unmountedRef.current = false;
    fetchAccess();
    return () => {
      unmountedRef.current = true;
    };
  }, [fetchAccess]);

  // ------ periodic polling (only while LOCKED and successfully loaded) ------
  useEffect(() => {
    const isLocked = access !== null && !access.pin;
    if (!isLocked) {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
      return;
    }

    pollRef.current = setInterval(() => {
      fetchAccess();
    }, POLL_INTERVAL_MS);

    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [access, fetchAccess]);

  // ------ derived values ------
  const status: DoorLockStatus | null = useMemo(() => {
    if (!access) return null;
    // Server is the GPS gate: non-empty pin = unlocked, empty pin = locked.
    return access.pin ? "unlocked" : "locked";
  }, [access]);

  // Convert distance_meters to kilometers for UI display
  const distanceKm = useMemo(() => {
    if (!access) return 0;
    return access.distanceMeters / 1000;
  }, [access]);

  const copyCode = useCallback(async () => {
    if (!access?.pin) return;
    try {
      await navigator.clipboard.writeText(access.pin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API can fail in insecure contexts — silent no-op.
    }
  }, [access]);

  const validUntilDate = access?.validUntil ? new Date(access.validUntil) : null;
  const validUntilLabel = validUntilDate && !isNaN(validUntilDate.getTime())
    ? formatShortDate(validUntilDate)
    : bookingCheckOut
    ? formatShortDate(new Date(bookingCheckOut))
    : "";

  const validFromDate = access?.validFrom ? new Date(access.validFrom) : null;
  const checkInLabel = validFromDate && !isNaN(validFromDate.getTime())
    ? formatShortDate(validFromDate)
    : "";

  return {
    loading,
    loadError,
    geoError,
    refetch: fetchAccess,
    status,
    pin: access?.pin ?? "",
    distanceKm,
    instructions: access?.instructions ?? "",
    propertyName,
    checkInLabel,
    checkOutLabel: validUntilLabel,
    copied,
    copyCode,
  };
}
