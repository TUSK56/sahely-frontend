declare namespace google.maps {
  class Map {
    constructor(element: Element, options: MapOptions);
    setCenter(center: LatLngLiteral): void;
    setZoom(zoom: number): void;
    fitBounds(bounds: LatLngBounds, padding?: number | Padding): void;
    addListener(eventName: string, handler: (event: MapMouseEvent) => void): MapsEventListener;
    getCenter(): LatLng | undefined;
  }

  class Marker {
    constructor(options: MarkerOptions);
    setMap(map: Map | null): void;
    setPosition(position: LatLngLiteral): void;
    getPosition(): LatLng | undefined;
    addListener(eventName: string, handler: (event: MapMouseEvent) => void): MapsEventListener;
  }

  class Circle {
    constructor(options: CircleOptions);
    setMap(map: Map | null): void;
  }

  class Polyline {
    constructor(options: PolylineOptions);
    setMap(map: Map | null): void;
  }

  class InfoWindow {
    constructor(options?: { content?: string });
    open(options: { map: Map; anchor?: Marker }): void;
  }

  class Geocoder {
    geocode(request: { address: string }, callback: (results: GeocoderResult[] | null, status: GeocoderStatus) => void): void;
  }

  class LatLngBounds {
    constructor();
    extend(point: LatLngLiteral): void;
  }

  interface LatLng { lat(): number; lng(): number; }
  interface MapMouseEvent { latLng?: LatLng; }
  interface LatLngLiteral { lat: number; lng: number; }
  interface MapOptions { center: LatLngLiteral; zoom: number; mapTypeControl?: boolean; streetViewControl?: boolean; fullscreenControl?: boolean; }
  interface MarkerOptions { map?: Map; position: LatLngLiteral; title?: string; draggable?: boolean; icon?: string | Symbol; }
  interface CircleOptions { map?: Map; center: LatLngLiteral; radius: number; strokeColor?: string; strokeOpacity?: number; strokeWeight?: number; fillColor?: string; fillOpacity?: number; }
  interface PolylineOptions { map?: Map; path: LatLngLiteral[]; strokeColor?: string; strokeOpacity?: number; strokeWeight?: number; icons?: unknown[]; }
  interface GeocoderResult { formatted_address: string; geometry: { location: LatLng }; }
  type GeocoderStatus = "OK" | string;
  interface MapsEventListener { remove(): void; }
  interface Padding { top: number; right: number; bottom: number; left: number; }
  const event: { clearInstanceListeners(instance: object): void };
}
