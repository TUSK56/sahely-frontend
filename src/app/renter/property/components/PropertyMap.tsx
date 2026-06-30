import { MapPin } from "lucide-react";
import type { PropertyLocation } from "@/src/types/property";

interface PropertyMapProps {
  location: PropertyLocation;
}

export function PropertyMap({ location }: PropertyMapProps) {
  const { lat, lng, address, city, country } = location;

  // OpenStreetMap embed — no API key required
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.01},${lat - 0.01},${lng + 0.01},${lat + 0.01}&layer=mapnik&marker=${lat},${lng}`;

  return (
    <div className="space-y-3">
      
      <h2 className="text-base font-semibold text-gray-900">Location</h2>

      <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
        <iframe
          title="Property location map"
          src={mapSrc}
          width="100%"
          height="200"
          style={{ border: 0 }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      <div className="flex items-center gap-1.5 text-sm text-gray-600">
        <MapPin size={14} className="shrink-0 text-blue-500" />
        <span>
          {address}, {city}, {country}
        </span>
      </div>
    </div>
  );
}