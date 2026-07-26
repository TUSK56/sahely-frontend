"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, LocateFixed, Search as SearchIcon } from "lucide-react";
import { getMapPins, getMapSuggestions, type MapPin, type MapSuggestion } from "@/src/lib/api/map";
import { loadGoogleMaps } from "@/src/lib/googleMaps";

export interface LatLng { lat: number; lng: number; }

interface GoogleMapViewProps {
  center: LatLng;
  zoom?: number;
  selectedPosition?: LatLng;
  draggableSelectedMarker?: boolean;
  onPositionChange?: (position: LatLng) => void;
  searchQuery?: string;
  onAddressResolved?: (address: string) => void;
  showBackendPins?: boolean;
  radiusKm?: number;
  className?: string;
}

const goldMarker = "https://maps.google.com/mapfiles/ms/icons/yellow-dot.png";

export default function GoogleMapView({ center, zoom = 12, selectedPosition, draggableSelectedMarker = false, onPositionChange, searchQuery = "", onAddressResolved, showBackendPins = true, radiusKm = 25, className = "h-[320px]" }: GoogleMapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const selectedMarkerRef = useRef<google.maps.Marker | null>(null);
  const backendMarkersRef = useRef<google.maps.Marker[]>([]);
  const [error, setError] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [suggestions, setSuggestions] = useState<MapSuggestion[]>([]);
  const debounceRef = useRef<number | null>(null);

  const renderPins = (pins: MapPin[]) => {
    const map = mapRef.current;
    if (!map) return;
    backendMarkersRef.current.forEach((marker) => marker.setMap(null));
    backendMarkersRef.current = pins.map((pin) => {
      const marker = new google.maps.Marker({ map, position: pin, title: pin.title, icon: goldMarker });
      marker.addListener("click", () => new google.maps.InfoWindow({ content: `<strong>${pin.title}</strong>${pin.description ? `<br/>${pin.description}` : ""}` }).open({ map, anchor: marker }));
      return marker;
    });
  };

  useEffect(() => {
    let cancelled = false;
    let listener: google.maps.MapsEventListener | undefined;
    loadGoogleMaps().then(() => {
      if (cancelled || !containerRef.current) return;
      const map = new google.maps.Map(containerRef.current, { center, zoom, mapTypeControl: false, streetViewControl: false, fullscreenControl: false });
      mapRef.current = map;
      setMapReady(true);
      map.addListener("click", (event) => { const point = event.latLng; if (point) onPositionChange?.({ lat: point.lat(), lng: point.lng() }); });
      if (showBackendPins) {
        getMapPins().then(renderPins).catch(() => setError("Could not load map pins."));
        listener = map.addListener("idle", () => {
          const mapCenter = map.getCenter();
          if (!mapCenter) return;
          window.clearTimeout(debounceRef.current ?? undefined);
          debounceRef.current = window.setTimeout(() => getMapPins({ lat: mapCenter.lat(), lng: mapCenter.lng() }, radiusKm).then(renderPins).catch(() => setError("Could not update nearby map pins.")), 350);
        });
      }
    }).catch((reason: Error) => setError(reason.message));
    return () => { cancelled = true; listener?.remove(); backendMarkersRef.current.forEach((marker) => marker.setMap(null)); };
  // Google Maps is initialized once; later prop changes are applied below.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { mapRef.current?.setCenter(center); mapRef.current?.setZoom(zoom); }, [center, zoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPosition) return;
    selectedMarkerRef.current?.setMap(null);
    const marker = new google.maps.Marker({ map, position: selectedPosition, draggable: draggableSelectedMarker, icon: goldMarker, title: "Selected location" });
    marker.addListener("dragend", () => { const point = marker.getPosition?.(); if (point) onPositionChange?.({ lat: point.lat(), lng: point.lng() }); });
    selectedMarkerRef.current = marker;
    return () => marker.setMap(null);
  }, [mapReady, selectedPosition, draggableSelectedMarker, onPositionChange]);

  useEffect(() => {
    window.clearTimeout(debounceRef.current ?? undefined);
    if (searchQuery.trim().length < 3) return setSuggestions([]);
    debounceRef.current = window.setTimeout(() => getMapSuggestions(searchQuery).then(setSuggestions).catch(() => setSuggestions([])), 350);
  }, [searchQuery]);

  const selectSuggestion = (suggestion: MapSuggestion) => {
    const apply = (position: LatLng, address: string) => { mapRef.current?.setCenter(position); mapRef.current?.setZoom(14); onPositionChange?.(position); onAddressResolved?.(address); setSuggestions([]); };
    if (suggestion.lat !== undefined && suggestion.lng !== undefined) return apply({ lat: suggestion.lat, lng: suggestion.lng }, suggestion.label);
    new google.maps.Geocoder().geocode({ address: suggestion.label }, (results, status) => {
      const result = results?.[0];
      if (status === "OK" && result) apply({ lat: result.geometry.location.lat(), lng: result.geometry.location.lng() }, result.formatted_address);
    });
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    setError("");
    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const pos: LatLng = { lat: position.coords.latitude, lng: position.coords.longitude };
        mapRef.current?.panTo(pos);
        onPositionChange?.(pos);

        if (window.google?.maps?.Geocoder) {
          new google.maps.Geocoder().geocode({ location: pos }, (results, status) => {
            setIsLocating(false);
            const address = results?.[0]?.formatted_address;
            if (status === "OK" && address) {
              onAddressResolved?.(address);
            }
          });
        } else {
          setIsLocating(false);
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setError("Location access was denied. Please check your browser permissions.");
        } else if (err.code === err.TIMEOUT) {
          setError("Could not determine your location in time.");
        } else {
          setError("Unable to retrieve your current location.");
        }
      },
      { enableHighAccuracy: false, timeout: 8_000, maximumAge: 60_000 }
    );
  };

  return <div className={`relative w-full overflow-hidden rounded-2xl ${className}`}>
    <div ref={containerRef} className="h-full w-full" />
    {suggestions.length > 0 && <div className="absolute left-2 right-2 top-2 z-10 max-h-56 overflow-y-auto rounded-xl border border-gray-100 bg-white shadow-lg">{suggestions.map((suggestion, index) => <button key={`${suggestion.label}-${index}`} onClick={() => selectSuggestion(suggestion)} className="flex w-full items-start gap-2 border-b border-gray-50 px-4 py-2.5 text-left text-xs text-[#1A1A1A] last:border-0 hover:bg-[#F4EBE1]"><SearchIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C5A572]" />{suggestion.label}</button>)}</div>}
    {onPositionChange && <button onClick={useCurrentLocation} disabled={isLocating} className="absolute bottom-4 left-4 z-10 flex items-center gap-1.5 rounded-full bg-[#C5A572]/95 px-4 py-2.5 text-xs font-bold text-[#1B2A41] shadow disabled:opacity-80">{isLocating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LocateFixed className="h-3.5 w-3.5" />}{isLocating ? "Locating..." : "Use current location"}</button>}
    {error && <p className="absolute inset-x-3 bottom-3 z-10 rounded-lg bg-white/95 px-3 py-2 text-xs text-red-600 shadow">{error}</p>}
  </div>;
}
