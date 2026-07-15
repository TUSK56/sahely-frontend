"use client";

import { useEffect, useRef, useState } from "react";
import { loadGoogleMaps } from "@/src/lib/googleMaps";

interface RenterTrackingMapProps { propertyLocation: { lat: number; lng: number }; userLocation: { lat: number; lng: number } | null; unlockRadiusKm: number; locationHistory: Array<{ lat: number; lng: number }>; }

export default function RenterTrackingMap({ propertyLocation, userLocation, unlockRadiusKm, locationHistory }: RenterTrackingMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const overlaysRef = useRef<Array<{ setMap(map: google.maps.Map | null): void }>>([]);
  const [error, setError] = useState("");
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadGoogleMaps().then(() => {
      if (cancelled || !containerRef.current) return;
      mapRef.current = new google.maps.Map(containerRef.current, { center: propertyLocation, zoom: 13, mapTypeControl: false, streetViewControl: false, fullscreenControl: false });
      setMapReady(true);
    }).catch((reason: Error) => setError(reason.message));
    return () => { cancelled = true; overlaysRef.current.forEach((overlay) => overlay.setMap(null)); };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    overlaysRef.current.forEach((overlay) => overlay.setMap(null));
    const overlays: Array<{ setMap(map: google.maps.Map | null): void }> = [];
    overlays.push(new google.maps.Marker({ map, position: propertyLocation, title: "Property", icon: "https://maps.google.com/mapfiles/ms/icons/yellow-dot.png" }));
    overlays.push(new google.maps.Circle({ map, center: propertyLocation, radius: unlockRadiusKm * 1000, strokeColor: "#C5A572", strokeOpacity: 1, strokeWeight: 1.5, fillColor: "#C5A572", fillOpacity: 0.15 }));
    if (userLocation) overlays.push(new google.maps.Marker({ map, position: userLocation, title: "Your location", icon: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png" }));
    if (locationHistory.length > 1) overlays.push(new google.maps.Polyline({ map, path: locationHistory, strokeColor: "#3B82F6", strokeOpacity: 0.6, strokeWeight: 3 }));
    overlaysRef.current = overlays;
    const bounds = new google.maps.LatLngBounds();
    [propertyLocation, userLocation, ...locationHistory].filter((point): point is { lat: number; lng: number } => Boolean(point)).forEach((point) => bounds.extend(point));
    if (userLocation || locationHistory.length > 1) map.fitBounds(bounds, 50); else { map.setCenter(propertyLocation); map.setZoom(13); }
  }, [mapReady, propertyLocation, userLocation, unlockRadiusKm, locationHistory]);

  return <div className="relative h-[320px] w-full overflow-hidden rounded-2xl border border-[#EDEBE6] shadow-sm"><div ref={containerRef} className="h-full w-full" />{error && <p className="absolute inset-x-3 bottom-3 rounded-lg bg-white/95 px-3 py-2 text-xs text-red-600">{error}</p>}</div>;
}
