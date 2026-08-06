"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getSmartLockPin, getBookingById } from "@/src/app/renter/booking/bookingService";
import type { DoorAccessInfo, DoorLockStatus, GeoErrorKind } from "@/src/types/booking";
import { formatShortDate } from "@/src/lib/utils";
import { notifyBookingsChanged } from "@/src/lib/bookingsSync";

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
  /** Property title, sourced from the booking detail (mirrors the backend's own `title` field). */
  const [title, setTitle] = useState<string>("");
  /** Checkout date from booking detail as fallback for display. */
  const [bookingCheckOut, setBookingCheckOut] = useState<string>("");

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const unmountedRef = useRef(false);
  // Guards against an older, slower request (e.g. a poll tick) resolving
  // after a newer one and overwriting fresher state with stale data —
  // out-of-order network responses are otherwise a real risk once both
  // manual "Try again" clicks and the 45s poll can have requests in flight
  // at once.
  const requestIdRef = useRef(0);

  // ------ core fetch ------
  const fetchAccess = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    const isStale = () => unmountedRef.current || requestId !== requestIdRef.current;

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
    if (isStale()) return;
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
      if (isStale()) return;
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

    if (isStale()) return;

    // 2. Fetch booking detail for property name & fallback checkout ----
    try {
      const detail = await getBookingById(bookingId);
      if (!isStale()) {
        setTitle(detail.data.title || "");
        setBookingCheckOut(detail.data.checkOut || "");
      }
    } catch {
      // Non-critical — we still proceed without a property name.
    }

    if (isStale()) return;

    // 3. Smart Lock PIN API call ---------------------------------------
    try {
      const res = await getSmartLockPin(bookingId, coords.lat, coords.lng);

      if (isStale()) return;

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

      // Smart lock access does NOT drive booking classification — a booking
      // becomes Active purely by CheckInDateTime arriving, whether or not the
      // door has ever been unlocked. This refetch is just a convenience: a
      // successful unlock is a real user action worth nudging every other
      // already-mounted booking view (hero, stay info, tabs, badges) to
      // refresh on, same as payment/cancellation/approval do elsewhere.
      if (data.pin) {
        notifyBookingsChanged();
      }
    } catch (err: unknown) {
      if (isStale()) return;

      // Surface the backend's error.message verbatim — it's already
      // user-appropriate for both "no smart lock configured" and "code not
      // generated yet" (confirmed via live Postman testing).
      const apiErr = err as { data?: { error?: { message?: string } }; message?: string };
      const backendMessage =
        apiErr?.data?.error?.message ?? apiErr?.message ?? "Something went wrong. Please try again.";

      setLoadError(backendMessage);
      setAccess(null);
    } finally {
      if (!isStale()) setLoading(false);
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

  // ------ periodic polling (until a PIN is actually revealed) ------
  // Polls on *any* not-yet-unlocked outcome, not just a successful
  // "locked" response — including the check-in-window-hasn't-started and
  // too-far-away cases, which the backend can just as easily return as an
  // error rather than a success-with-empty-pin. Without this, whichever of
  // those hit the catch block (see fetchAccess above) would leave the user
  // stuck on a static error screen with no automatic re-check once their
  // window opens or they walk closer — exactly the "requires a manual
  // refresh" gap this hook exists to avoid. Geolocation permission errors
  // are the one exception: retrying can't fix those without the user
  // acting (granting permission), so polling would just be wasted calls.
  useEffect(() => {
    const alreadyUnlocked = !!access?.pin;
    if (alreadyUnlocked || geoError) {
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
  }, [access, geoError, fetchAccess]);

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
    title,
    checkInLabel,
    checkOutLabel: validUntilLabel,
    copied,
    copyCode,
  };
}
