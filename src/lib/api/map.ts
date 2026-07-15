export interface MapPin {
  id: string;
  lat: number;
  lng: number;
  title: string;
  description?: string;
}

export interface MapSuggestion {
  label: string;
  lat?: number;
  lng?: number;
}

const numberValue = (value: unknown) => typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
async function mapFetch(path: string): Promise<unknown> {
  // This rewrite targets https://sahely-backend.vercel.app/api/v1 in next.config.ts.
  const response = await fetch(`/api/proxy${path}`);
  if (!response.ok) throw new Error(`Map request failed (${response.status})`);
  return response.json();
}
const record = (value: unknown): Record<string, unknown> => value && typeof value === "object" ? value as Record<string, unknown> : {};
const listFrom = (value: unknown): unknown[] => {
  if (Array.isArray(value)) return value;
  const data = record(value).data;
  if (Array.isArray(data)) return data;
  const dataRecord = record(data);
  return [dataRecord.pins, dataRecord.results, dataRecord.items, dataRecord.properties].find(Array.isArray) as unknown[] || [];
};

function normalizePin(value: unknown, index: number): MapPin | null {
  const pin = record(value);
  const lat = numberValue(pin.lat ?? pin.latitude ?? record(pin.location).lat ?? record(pin.coordinates).lat);
  const lng = numberValue(pin.lng ?? pin.lon ?? pin.longitude ?? record(pin.location).lng ?? record(pin.coordinates).lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { id: String(pin.id ?? pin.property_id ?? index), lat, lng, title: String(pin.title ?? pin.name ?? pin.address ?? "Property"), description: typeof pin.description === "string" ? pin.description : undefined };
}

export async function getMapPins(center?: { lat: number; lng: number }, radiusKm = 25): Promise<MapPin[]> {
  const params = center ? `?${new URLSearchParams({ lat: String(center.lat), lng: String(center.lng), radius_km: String(radiusKm) })}` : "";
  const response = await mapFetch(`/search/map${params}`);
  return listFrom(response).map(normalizePin).filter((pin): pin is MapPin => Boolean(pin));
}

export async function getMapSuggestions(query: string): Promise<MapSuggestion[]> {
  const response = await mapFetch(`/search/suggestions?${new URLSearchParams({ q: query })}`);
  const body = record(response);
  const suggestions = listFrom(record(body.data).suggestions ?? body.suggestions);
  return suggestions.map((item) => {
    if (typeof item === "string") return { label: item };
    const value = record(item);
    const lat = numberValue(value.lat ?? value.latitude);
    const lng = numberValue(value.lng ?? value.lon ?? value.longitude);
    return { label: String(value.label ?? value.text ?? value.title ?? value.name ?? value.query ?? value.value ?? ""), lat: Number.isFinite(lat) ? lat : undefined, lng: Number.isFinite(lng) ? lng : undefined };
  }).filter((item) => item.label);
}
