import { apiFetch } from "@/src/lib/api/client";
import type { Property } from "@/src/types/property";

export interface PropertyListResponse {
  status?: string;
  success?: boolean;
  data: {
    properties: Property[];
    total: number;
    page: number;
    per_page: number;
  } | Property[];
}

export interface FeaturedPropertiesResponse {
  status?: string;
  success?: boolean;
  data: Property[];
}

export interface PropertyDetailResponse {
  status?: string;
  success?: boolean;
  data: Property;
}

export interface PropertyAvailabilityResponse {
  status?: string;
  success?: boolean;
  data: {
    available: boolean;
    dates?: string[];
  };
}

export interface EmergencyAccessResponse {
  status?: string;
  success?: boolean;
  message?: string;
}

export interface SubmitReviewResponse {
  status?: string;
  success?: boolean;
  message?: string;
}

/**
 * 1. Search Properties (with filters)
 */
export async function searchProperties(params: Record<string, string | number | boolean>): Promise<PropertyListResponse> {
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") {
      queryParams.set(key, String(val));
    }
  });
  return apiFetch<PropertyListResponse>(`/properties?${queryParams.toString()}`, {
    auth: false,
  });
}

/**
 * 2. Featured Properties
 */
export async function getFeaturedProperties(): Promise<FeaturedPropertiesResponse> {
  return apiFetch<FeaturedPropertiesResponse>("/properties/featured", {
    auth: false,
  });
}

/**
 * 3. Get Property by ID
 */
export async function getPropertyById(id: string): Promise<PropertyDetailResponse> {
  return apiFetch<PropertyDetailResponse>(`/properties/${id}`, {
    auth: false,
  });
}

/**
 * 4. Get Property Availability
 */
export async function getPropertyAvailability(id: string): Promise<PropertyAvailabilityResponse> {
  return apiFetch<PropertyAvailabilityResponse>(`/properties/${id}/availability`, {
    auth: false,
  });
}

/**
 * 5. Emergency Lock Access
 */
export async function requestEmergencyLockAccess(id: string, reason: string): Promise<EmergencyAccessResponse> {
  return apiFetch<EmergencyAccessResponse>(`/properties/${id}/smart-lock/emergency-access`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
}

/**
 * 6. Submit Property for Review
 */
export async function submitPropertyForReview(id: string): Promise<SubmitReviewResponse> {
  return apiFetch<SubmitReviewResponse>(`/properties/${id}/submit`, {
    method: "POST",
  });
}
