"use client";

import GoogleMapView, { type LatLng } from "@/src/components/maps/GoogleMapView";

export type { LatLng };

interface LocationMapProps {
  value: LatLng;
  onChange?: (pos: LatLng) => void;
  searchQuery?: string;
  onAddressResolved?: (label: string) => void;
  /** Renders a fixed, non-draggable marker with no click-to-reposition, search,
   * or "use current location" affordances — for display-only usage (e.g. the
   * Payment Request page) that must never let the viewer move the pin. */
  readOnly?: boolean;
  className?: string;
}

export default function LocationMap({
  value,
  onChange,
  searchQuery = "",
  onAddressResolved,
  readOnly = false,
  className,
}: LocationMapProps) {
  return (
    <GoogleMapView
      center={value}
      selectedPosition={value}
      draggableSelectedMarker={!readOnly}
      onPositionChange={readOnly ? undefined : onChange}
      searchQuery={readOnly ? "" : searchQuery}
      onAddressResolved={readOnly ? undefined : onAddressResolved}
      className={className}
    />
  );
}
