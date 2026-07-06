"use client";

import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed, Search as SearchIcon } from "lucide-react";

// --- Fix default marker icons breaking under webpack/Next.js ---
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Custom gold marker to match the brand color (#C5A572)
const goldIcon = new L.Icon({
  iconUrl:
    "data:image/svg+xml;base64," +
    btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 24 24" fill="none">
        <path d="M12 2C7.58 2 4 5.58 4 10c0 5.25 6.5 11 7.3 11.66a1 1 0 0 0 1.4 0C13.5 21 20 15.25 20 10c0-4.42-3.58-8-8-8z" fill="#C5A572" stroke="#1B2A41" stroke-width="1.2"/>
        <circle cx="12" cy="10" r="3.2" fill="#1B2A41"/>
      </svg>
    `),
  iconSize: [34, 34],
  iconAnchor: [17, 34],
});

export interface LatLng {
  lat: number;
  lng: number;
}

interface GeocodeResult {
  display_name: string;
  lat: string;
  lon: string;
}

// Default center: North Coast, Egypt (roughly Sahel area)
const DEFAULT_CENTER: LatLng = { lat: 30.95, lng: 28.75 };

function Recenter({ center }: { center: LatLng }) {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom(), { animate: true });
  }, [center, map]);
  return null;
}

function ClickHandler({ onPick }: { onPick: (pos: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function LocationMap({
  value,
  onChange,
  searchQuery,
  onAddressResolved,
}: {
  value: LatLng;
  onChange: (pos: LatLng) => void;
  searchQuery: string;
  onAddressResolved?: (label: string) => void;
}) {
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced search against Nominatim (free OpenStreetMap geocoding, no API key)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!searchQuery || searchQuery.trim().length < 3) {
      setResults([]);
      setShowResults(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(
            searchQuery
          )}`,
          {
            headers: {
              // Nominatim's usage policy asks for a distinguishable client;
              // in the browser this header may be overridden by the browser itself, that's fine.
              "Accept-Language": "en",
            },
          }
        );
        const data: GeocodeResult[] = await res.json();
        setResults(data);
        setShowResults(true);
      } catch (err) {
        console.error("Geocoding error:", err);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchQuery]);

  const handleSelectResult = (r: GeocodeResult) => {
    const pos = { lat: parseFloat(r.lat), lng: parseFloat(r.lon) };
    onChange(pos);
    onAddressResolved?.(r.display_name);
    setShowResults(false);
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      (err) => console.error("Geolocation error:", err)
    );
  };

  return (
    <div className="relative w-full h-[320px] rounded-2xl overflow-hidden mb-6">
      <MapContainer
        center={[value.lat, value.lng]}
        zoom={12}
        scrollWheelZoom={true}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker
          position={[value.lat, value.lng]}
          icon={goldIcon}
          draggable
          eventHandlers={{
            dragend: (e) => {
              const marker = e.target as L.Marker;
              const pos = marker.getLatLng();
              onChange({ lat: pos.lat, lng: pos.lng });
            },
          }}
        />
        <ClickHandler onPick={onChange} />
        <Recenter center={value} />
      </MapContainer>

      {/* Search results dropdown, positioned above the map */}
      {showResults && results.length > 0 && (
        <div className="absolute top-2 left-2 right-2 bg-white rounded-xl shadow-lg border border-gray-100 z-[1000] max-h-56 overflow-y-auto">
          {results.map((r, i) => (
            <button
              key={i}
              onClick={() => handleSelectResult(r)}
              className="w-full text-left px-4 py-2.5 text-xs text-[#1A1A1A] hover:bg-[#F4EBE1] border-b border-gray-50 last:border-0 flex items-start gap-2"
            >
              <SearchIcon className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#C5A572]" />
              <span className="line-clamp-2">{r.display_name}</span>
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="absolute top-2 right-2 bg-white/90 text-[10px] font-semibold px-2.5 py-1 rounded-full z-[1000] text-[#5E6470]">
          جاري البحث...
        </div>
      )}

      <div className="absolute bottom-4 left-4 z-[1000]">
        <button
          onClick={handleUseCurrentLocation}
          className="flex items-center gap-1.5 bg-[#C5A572]/95 text-[#1B2A41] text-xs font-bold px-4 py-2.5 rounded-full hover:bg-[#C5A572] transition-colors shadow"
        >
          <LocateFixed className="w-3.5 h-3.5" /> Use current location
        </button>
      </div>
    </div>
  );
}