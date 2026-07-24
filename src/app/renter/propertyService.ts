import { apiFetch } from "@/src/lib/api/client";
import { getPropertyImages } from "@/src/lib/utils";
import type { Property, PropertyLocation } from "@/src/types/property";

export interface PropertyListResponse {
  status?: string;
  success?: boolean;
  data: {
    data: Property[];
    total: number;
    page: number;
    limit: number;
    totalPages?: number;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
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

// The real response has no top-level "available" boolean — confirmed live
// against `GET /properties/:id/availability` — it returns the blocked date
// range instead: { property_id, from, to, blocked_dates: [{ date, reason,
// booking_id }] }. Callers must derive availability from `blocked_dates`.
export interface PropertyAvailabilityResponse {
  status?: string;
  success?: boolean;
  data: {
    property_id: string;
    from: string;
    to: string;
    blocked_dates: { date: string; reason: string; booking_id: string }[];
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
 *
 * Hits the dedicated search endpoint (`/search/properties`), not the plain
 * `/properties` list endpoint — the latter has no keyword/text-search support
 * at all (confirmed against the live API: it silently ignores any `q`/
 * `search`/`keyword` param and always returns the unfiltered list). Only
 * `/search/properties` implements text search, via its `keyword` param.
 */
export async function searchProperties(params: Record<string, string | number | boolean>): Promise<PropertyListResponse> {
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") {
      queryParams.set(key, String(val));
    }
  });
  return apiFetch<PropertyListResponse>(`/search/properties?${queryParams.toString()}`, {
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
 * The `/properties/:id` endpoint returns the raw DB-shaped property record,
 * not the normalized `Property` shape the rest of the app renders (verified
 * against the live API): no `pricePerNight`/`serviceFee`/`currency`/`type`/
 * `location` object — instead `nightlyRate` (decimal string), `basePricePerNight`
 * (integer piastres), `cleaningFee` (integer piastres), `propertyType`, and flat
 * `city`/`governorate`/`country`/`latitude`/`longitude`. Without this mapping,
 * every consumer reading `property.pricePerNight`/`location`/`type` gets
 * `undefined`, which is what produced "NaN" prices and broke the Active-stay
 * view (property never resolved) throughout the booking flow.
 */
function normalizePropertyFromApi(raw: Property): Property {
  const data = raw as unknown as Record<string, unknown>;

  const nightlyRate = parseFloat(data.nightlyRate as string);
  const pricePerNight =
    typeof raw.pricePerNight === "number"
      ? raw.pricePerNight
      : !Number.isNaN(nightlyRate) && nightlyRate > 0
      ? nightlyRate
      : typeof data.basePricePerNight === "number"
      ? (data.basePricePerNight as number) / 100
      : 0;

  const serviceFee =
    typeof raw.serviceFee === "number"
      ? raw.serviceFee
      : typeof data.cleaningFee === "number"
      ? (data.cleaningFee as number) / 100
      : 0;

  const ratingFromAverage = parseFloat(data.averageRating as string);
  const rating =
    typeof raw.rating === "number"
      ? raw.rating
      : !Number.isNaN(ratingFromAverage)
      ? ratingFromAverage
      : 0;

  // Backend sends latitude/longitude as either a number or a numeric string
  // (e.g. "30.1441170") depending on endpoint/DB driver — parse both forms
  // and reject anything non-numeric instead of silently dropping location.
  const parseCoord = (value: unknown): number | undefined => {
    if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
    if (typeof value === "string") {
      const parsed = parseFloat(value);
      return Number.isFinite(parsed) ? parsed : undefined;
    }
    return undefined;
  };
  const lat = parseCoord(data.latitude);
  const lng = parseCoord(data.longitude);
  const city = (data.city as string | null) ?? raw.location?.city;
  const country = (data.country as string | null) ?? raw.location?.country ?? "Egypt";
  const location: PropertyLocation | undefined =
    raw.location ??
    (lat !== undefined && lng !== undefined
      ? {
          lat,
          lng,
          address: (data.addressLine1 as string | null) || city || "",
          city: city || "",
          country,
        }
      : undefined);

  return {
    ...raw,
    pricePerNight,
    serviceFee,
    currency: raw.currency ?? "EGP",
    type: raw.type ?? (data.propertyType as string) ?? "Villa",
    unit: raw.unit ?? ((data.unitNumber as string | null) || undefined),
    rating,
    reviewCount: raw.reviewCount ?? (data.totalReviews as number) ?? 0,
    bedrooms: raw.bedrooms ?? (typeof data.bedrooms === "number" ? data.bedrooms : undefined),
    bathrooms: raw.bathrooms ?? (typeof data.bathrooms === "number" ? data.bathrooms : undefined),
    // `images` is typed as a required string[], but a property with zero
    // gallery uploads has been observed returning `images: null` rather than
    // `[]`, arrays that do exist have contained null/empty-string entries
    // for a deleted photo, and the real photo sometimes only exists under
    // `coverImageUrl` with `images` empty/missing entirely (the Home page's
    // card mapper already checked `coverImageUrl` — this normalizer never
    // did, which is exactly why the same property's image showed on Home
    // but not on Property Details). getPropertyImages() folds every field
    // name a real property has used for its photo(s) into this one array,
    // so `images[0]` is reliably "the right hero image" for every caller.
    images: getPropertyImages(data),
    location,
  };
}

/**
 * 3. Get Property by ID
 */
export async function getPropertyById(id: string): Promise<PropertyDetailResponse> {
  const res = await apiFetch<PropertyDetailResponse>(`/properties/${id}`, {
    auth: false,
  });
  return { ...res, data: normalizePropertyFromApi(res.data) };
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
