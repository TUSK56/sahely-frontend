import { apiFetch } from "@/src/lib/api/client";
import type { OwnerProperty, GetMyPropertiesResponse } from "@/src/types/ownerProperty";

export async function getMyProperties(): Promise<OwnerProperty[]> {
  const res = await apiFetch<GetMyPropertiesResponse>("/properties/mine", {
    method: "GET",
  });
  return res.data;
}

export interface PropertyPayload {
  title: string;
  description: string;
  base_price_per_night: string;
  bedrooms: number;
  bathrooms: number;
  max_guests: number;
  property_type: string;
  unit_number?: string;
  floor_number?: string;
  max_occupancy: number;
  area_sqm?: number;
  deposit_amount?: number;
  listing_start_date?: string;
  listing_end_date?: string;
  beach_distance_meters?: number;
  cancellation_policy?: string;
}

interface SinglePropertyResponse {
  success: boolean;
  data: OwnerProperty;
}

export async function createProperty(
  payload: Partial<PropertyPayload>
): Promise<OwnerProperty> {
  const res = await apiFetch<SinglePropertyResponse>("/properties/addProperty", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateProperty(
  id: string,
  payload: Partial<PropertyPayload>
): Promise<OwnerProperty> {
  const res = await apiFetch<SinglePropertyResponse>(`/properties/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function addPropertyImage(
  propertyId: string,
  imageUrl: string,
  isCover: boolean = false
): Promise<void> {
  await apiFetch(`/properties/${propertyId}/images`, {
    method: "POST",
    body: JSON.stringify({ image_url: imageUrl, is_cover: isCover }),
  });
}

export async function submitPropertyForReview(id: string): Promise<OwnerProperty> {
  const res = await apiFetch<SinglePropertyResponse>(`/properties/${id}/submit`, {
    method: "POST",
  });
  return res.data;
}

export async function deleteProperty(propertyId: string): Promise<void> {
  await apiFetch(`/properties/${propertyId}`, { method: "DELETE" });
}