import { apiFetch } from "@/src/lib/api/client";

export interface LocationData {
  lat: number;
  lng: number;
  accuracy?: number;
  created_at?: string;
}

export interface LocationResponse<T> {
  status: string;
  data: T;
}

/**
 * Pushes the user's current location (lat, lng, accuracy) to the backend.
 */
export async function updateMyLocation(lat: number, lng: number, accuracy: number): Promise<void> {
  await apiFetch<void>("/location", {
    method: "PATCH",
    body: JSON.stringify({ lat, lng, accuracy }),
  });
}

/**
 * Fetches the user's most recently saved location.
 */
export async function getLatestLocation(): Promise<LocationData | null> {
  try {
    const response = await apiFetch<LocationResponse<LocationData> | LocationData>("/location/latest");
    if (!response) return null;
    
    // Support both wrapped response { status, data } and direct response
    if ("data" in response && response.data) {
      return response.data;
    }
    return response as LocationData;
  } catch (err) {
    console.error("Failed to fetch latest location:", err);
    return null;
  }
}

/**
 * Fetches a list of past location points.
 */
export async function getLocationHistory(limit = 50): Promise<LocationData[]> {
  try {
    const response = await apiFetch<LocationResponse<LocationData[]> | LocationData[]>(
      `/location/history?limit=${limit}`
    );
    if (!response) return [];
    
    if ("data" in response && response.data) {
      return response.data;
    }
    return response as LocationData[];
  } catch (err) {
    console.error("Failed to fetch location history:", err);
    return [];
  }
}
