"use client";

import { MapPin } from "lucide-react";
import GoogleMapView from "@/src/components/maps/GoogleMapView";
import type { PropertyLocation } from "@/src/types/property";

interface PropertyMapProps { location: PropertyLocation; }

export function PropertyMap({ location }: PropertyMapProps) {
  const { lat, lng, address, city, country } = location;
  return <div className="space-y-3">
    <h2 className="text-base font-semibold text-gray-900">Location</h2>
    <GoogleMapView center={{ lat, lng }} selectedPosition={{ lat, lng }} zoom={14} showBackendPins={false} className="h-[200px] rounded-xl border border-gray-200 shadow-sm" />
    <div className="flex items-center gap-1.5 text-sm text-gray-600"><MapPin size={14} className="shrink-0 text-blue-500" /><span>{address}, {city}, {country}</span></div>
  </div>;
}
