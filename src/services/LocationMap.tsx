"use client";

import GoogleMapView, { type LatLng } from "@/src/components/maps/GoogleMapView";

export type { LatLng };

export default function LocationMap({ value, onChange, searchQuery, onAddressResolved }: { value: LatLng; onChange: (pos: LatLng) => void; searchQuery: string; onAddressResolved?: (label: string) => void; }) {
  return <GoogleMapView center={value} selectedPosition={value} draggableSelectedMarker onPositionChange={onChange} searchQuery={searchQuery} onAddressResolved={onAddressResolved} />;
}
