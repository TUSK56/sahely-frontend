"use client";

import { useEffect, useRef, useState } from "react";
import { updateMyLocation, getLatestLocation, LocationData } from "@/src/services/locationService";

/**
 * Hook to track browser Geolocation and sync it with backend Location API.
 * 
 * @param isActive Whether tracking should be active.
 * @param updateIntervalMs Minimum duration between backend location updates (throttled).
 */
export function useLocationTracking(isActive = true, updateIntervalMs = 15000) {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const lastUpdatedRef = useRef<number>(0);
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !isActive) {
      return;
    }

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }

    // Load user's most recently saved location as the initial state
    getLatestLocation().then((lastLoc) => {
      if (lastLoc) {
        setLocation((prev) => prev || lastLoc);
      }
    });

    const handleSuccess = async (position: GeolocationPosition) => {
      const { latitude, longitude, accuracy } = position.coords;
      const now = Date.now();

      const newLoc: LocationData = {
        lat: latitude,
        lng: longitude,
        accuracy,
      };

      setLocation(newLoc);
      setError(null);
      setPermissionDenied(false);

      // Throttle backend updates to save battery and network requests
      if (now - lastUpdatedRef.current >= updateIntervalMs) {
        lastUpdatedRef.current = now;
        try {
          await updateMyLocation(latitude, longitude, accuracy);
        } catch (err) {
          console.error("Failed to push user location to backend:", err);
        }
      }
    };

    const handleError = (err: GeolocationPositionError) => {
      console.warn("Geolocation watch error:", err);
      if (err.code === err.PERMISSION_DENIED) {
        setPermissionDenied(true);
        setError("Location access denied. Please enable location permissions.");
      } else {
        setError(err.message || "Failed to retrieve location.");
      }
    };

    // Begin watching position with standard options
    watchIdRef.current = navigator.geolocation.watchPosition(
      handleSuccess,
      handleError,
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 5000, // cached location of max 5 seconds is acceptable
      }
    );

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [isActive, updateIntervalMs]);

  const refetchLatest = async () => {
    const latest = await getLatestLocation();
    if (latest) {
      setLocation(latest);
    }
    return latest;
  };

  return {
    location,
    error,
    permissionDenied,
    refetchLatest,
  };
}
