import { ApiError, apiFetch } from "@/src/lib/api/client";
import { getPropertyImages } from "@/src/lib/utils";
import type {
  OwnerProperty,
  GetMyPropertiesResponse,
  ListingVisibilityResponse,
  OwnerPropertyStatus,
} from "@/src/types/ownerProperty";

/**
 * Normalizes a raw property record returned from owner API endpoints.
 * Extracts cover-first ordered image URLs via getPropertyImages() and sets
 * coverImageUrl so downstream components (dashboard, properties list, details,
 * edit, preview, portfolio) receive clean normalized image data.
 */
export function normalizeOwnerProperty(raw: OwnerProperty): OwnerProperty {
  if (!raw) return raw;
  const rawRecord = raw as unknown as Record<string, unknown>;
  const images = getPropertyImages(rawRecord);
  const coverImageUrl =
    raw.coverImageUrl ??
    (typeof rawRecord.cover_image_url === "string" ? rawRecord.cover_image_url : undefined) ??
    images[0] ??
    null;
  // Legacy "paused" maps to the current "inactive" listing state.
  const status: OwnerPropertyStatus =
    raw.status === "paused" ? "inactive" : raw.status;
  return {
    ...raw,
    status,
    images,
    coverImageUrl,
  };
}

/** Machine code from the standard API error envelope, if present. */
export function getApiErrorCode(err: unknown): string | undefined {
  if (!(err instanceof ApiError)) return undefined;
  const data = err.data as
    | { error?: { code?: string }; code?: string }
    | null
    | undefined;
  return data?.error?.code ?? data?.code;
}

/**
 * Maps unlist/relist failures to owner-facing copy. Prefer the server
 * message when it already explains the case; override only where the
 * product wants a fixed phrase (403 / 404).
 */
export function listingVisibilityErrorMessage(err: unknown): string {
  if (!(err instanceof ApiError)) {
    return err instanceof Error ? err.message : "Something went wrong. Please try again.";
  }
  const code = getApiErrorCode(err);
  if (err.status === 403 || code === "ERR_FORBIDDEN") {
    return "You don't have permission to change this listing.";
  }
  if (err.status === 404 || code === "ERR_NOT_FOUND") {
    return "Property not found.";
  }
  // 409 ERR_ACTIVE_BOOKINGS, 400 ERR_INVALID_STATE, and others — show
  // the backend's human message (it already names booking counts, etc.).
  return err.message || "Something went wrong. Please try again.";
}

export async function getMyProperties(): Promise<OwnerProperty[]> {
  const res = await apiFetch<GetMyPropertiesResponse>("/properties/mine", {
    method: "GET",
  });
  const list = res.data ?? [];
  return list.map(normalizeOwnerProperty);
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
  return normalizeOwnerProperty(res.data);
}

export async function updateProperty(
  id: string,
  payload: Partial<PropertyPayload>
): Promise<OwnerProperty> {
  const res = await apiFetch<SinglePropertyResponse>(`/properties/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return normalizeOwnerProperty(res.data);
}

/**
 * Represents a single uploaded property image as returned by the backend.
 * `id` is the backend-generated uuid — this is what must be passed to
 * setPropertyCoverImage / removePropertyImage, NOT the S3 url.
 *
 * NOTE: confirm the exact field name against the live response in Postman.
 * If the backend actually returns `image_id` instead of `id`, update the
 * `data?.id` access below accordingly.
 */
export interface PropertyImage {
  id: string;
  url: string;
  is_cover?: boolean;
  [key: string]: unknown;
}

interface AddPropertyImageResponse {
  success?: boolean;
  data?: PropertyImage;
}

export async function addPropertyImage(
  propertyId: string,
  imageUrl: string
): Promise<PropertyImage> {
  const res = await apiFetch<AddPropertyImageResponse>(`/properties/${propertyId}/images`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ image_url: imageUrl }).toString(),
  });

  if (!res?.data?.id) {
    throw new Error("Upload succeeded but the server didn't return an image id");
  }

  return res.data;
}

// The published OpenAPI contract identifies the image in the URL; neither
// operation accepts a JSON or form request body. Both expect the image's
// uuid (from PropertyImage.id), not its url.
export async function setPropertyCoverImage(propertyId: string, imageId: string): Promise<void> {
  await apiFetch(`/properties/${propertyId}/images/${encodeURIComponent(imageId)}/cover`, {
    method: "PUT",
  });
}

export async function removePropertyImage(propertyId: string, imageId: string): Promise<void> {
  await apiFetch(`/properties/${propertyId}/images/${encodeURIComponent(imageId)}`, {
    method: "DELETE",
  });
}

export interface PhotographyStatus {
  status?: string;
  requested?: boolean;
  completed?: boolean;
  notes?: string | null;
  [key: string]: unknown;
}

interface PhotographyStatusResponse {
  success?: boolean;
  data?: PhotographyStatus;
}

export async function getPhotographyStatus(propertyId: string): Promise<PhotographyStatus | null> {
  try {
    const response = await apiFetch<PhotographyStatusResponse>(
      `/properties/${propertyId}/photography/status`,
      { method: "GET" }
    );
    return response.data ?? null;
  } catch (error) {
    // A property with no request may be represented as 404 by the API.
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function requestProfessionalPhotography(
  propertyId: string,
  notes?: string
): Promise<void> {
  await apiFetch(`/properties/${propertyId}/photography/request`, {
    method: "POST",
    body: JSON.stringify(notes?.trim() ? { notes: notes.trim() } : {}),
  });
}

export async function submitPropertyForReview(id: string): Promise<OwnerProperty> {
  const res = await apiFetch<SinglePropertyResponse>(`/properties/${id}/submit`, {
    method: "POST",
  });
  return normalizeOwnerProperty(res.data);
}

interface ListingVisibilityApiResponse {
  success?: boolean;
  data?: ListingVisibilityResponse;
  id?: string;
  status?: "active" | "inactive";
  already?: boolean;
}

function unwrapListingVisibility(res: ListingVisibilityApiResponse): ListingVisibilityResponse {
  if (res.data?.id && res.data.status) return res.data;
  if (res.id && res.status) {
    return { id: res.id, status: res.status, already: res.already };
  }
  throw new Error("Listing visibility update succeeded but returned an unexpected shape.");
}

/** Take a live listing off the market. POST /properties/{id}/unlist — no body. */
export async function unlistProperty(id: string): Promise<ListingVisibilityResponse> {
  const res = await apiFetch<ListingVisibilityApiResponse>(`/properties/${id}/unlist`, {
    method: "POST",
  });
  return unwrapListingVisibility(res);
}

/** Put an inactive listing back online. POST /properties/{id}/relist — no body. */
export async function relistProperty(id: string): Promise<ListingVisibilityResponse> {
  const res = await apiFetch<ListingVisibilityApiResponse>(`/properties/${id}/relist`, {
    method: "POST",
  });
  return unwrapListingVisibility(res);
}

export async function deleteProperty(propertyId: string): Promise<void> {
  await apiFetch(`/properties/${propertyId}`, { method: "DELETE" });
}

// Only these fields are relied on by the calendar mapping; every other field
// the backend returns (amounts, payment metadata, etc.) is irrelevant here
// and left untyped rather than duplicated from the booking types module.
export interface OwnerCalendarBooking {
  id: string;
  propertyId: string;
  checkIn: string;
  checkOut: string;
  status: string;
  [key: string]: unknown;
}

interface GetOwnerCalendarResponse {
  success?: boolean;
  data: {
    month: string;
    bookings: OwnerCalendarBooking[];
  };
}

/**
 * Confirmed live: `GET /properties/mine/calendar` returns bookings across
 * the owner's ENTIRE portfolio and across unrelated months/years, ignoring
 * the `month` query param server-side (the same non-filtering behavior
 * already seen on the owner bookings `type=` param) — callers must filter
 * the returned list to the property and month they actually care about.
 */
export async function getOwnerCalendar(month: string): Promise<OwnerCalendarBooking[]> {
  const res = await apiFetch<GetOwnerCalendarResponse>(
    `/properties/mine/calendar?month=${encodeURIComponent(month)}`,
    { method: "GET" }
  );
  return res.data?.bookings ?? [];
}