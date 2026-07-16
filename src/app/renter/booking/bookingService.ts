import { apiFetch } from "@/src/lib/api/client";

// Types matching the backend API conventions (snake_case)
export interface BookingCalculatePayload {
  property_id: string;
  check_in: string; // ISO string or YYYY-MM-DD
  check_out: string;
  number_of_guests: number;
}

export interface BookingCalculateResponse {
  success: boolean;
  data: {
    property_id: string;
    number_of_nights: number;
    number_of_guests: number;
    // Money fields are returned as decimal strings (e.g. "15000.00"), not numbers.
    base_amount: string;
    service_fee: string;
    security_deposit: string;
    security_deposit_piastres: number;
    total_charged: string;
    owner_payout: string;
  };
}

export interface CreateBookingPayload {
  property_id: string;
  check_in: string;
  check_out: string;
  number_of_guests: number;
}

// Booking entities are returned camelCase (confirmed live: `checkIn`/`checkOut`,
// not `check_in`/`check_out`) — unlike `/bookings/calculate`'s hand-built
// snake_case DTO above, this shape is a direct dump of the Booking entity,
// matching the same camelCase convention already confirmed on the Property
// entity (`nightlyRate`, `propertyType`, etc.).
export interface BookingItemResponse {
  id: string;
  bookingRef: string;
  propertyId: string;
  propertyName: string;
  propertyImage?: string;
  location?: string;
  checkIn: string;
  checkOut: string;
  numberOfGuests: number;
  totalPrice: number;
  currency: string;
  status: "pending" | "confirmed" | "cancelled" | "completed" | "disputed";
  createdAt: string;
}

export interface ListBookingsResponse {
  success: boolean;
  data: BookingItemResponse[];
}

/**
 * The list-shape of this backend is NOT consistent across endpoints (already
 * confirmed live): `/properties/featured` returns a bare array under `data`,
 * while `/properties` and `/search/properties` double-nest it as
 * `data.data` (with `total`/`page`/`limit` alongside), and `/wishlists`
 * nests it under a named key (`data.items` or `data.wishlists`). Without an
 * authenticated call we can't pin down which shape `/bookings/my` /
 * `/bookings` actually use, so this unwraps every shape already observed on
 * this backend instead of assuming `data` is already the array — assuming
 * wrong silently produces an empty list (`undefined || []`), which is what
 * made a just-created booking appear to "vanish" instead of erroring.
 */
function extractBookingsList(data: unknown): BookingItemResponse[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as BookingItemResponse[];
    if (Array.isArray(obj.bookings)) return obj.bookings as BookingItemResponse[];
    if (Array.isArray(obj.items)) return obj.items as BookingItemResponse[];
  }
  return [];
}

export interface BookingDetailResponse {
  success: boolean;
  data: BookingItemResponse & {
    wifiCode?: string;
    checkInTime?: string;
    checkOutTime?: string;
    hostName?: string;
    hostAvatar?: string;
    description?: string;
    beds?: number;
    baths?: number;
  };
}

export interface ReceiptResponse {
  success: boolean;
  data: {
    booking_id: string;
    booking_ref: string;
    property_name: string;
    guest_name: string;
    check_in: string;
    check_out: string;
    payment_method: string;
    subtotal: number;
    service_fee: number;
    vat: number;
    total: number;
    currency: string;
    paid_at: string;
  };
}

export interface SmartLockPinResponse {
  status: string;
  data: {
    property_id: string;
    code: string;
    unlock_radius_km: number;
    check_in_at: string;
    check_out_at: string;
    distance_km?: number;
  };
}

export interface ChecklistItem {
  id: number;
  label: string;
  checked: boolean;
  meta?: string;
}

export interface BookingChecklistResponse {
  status: string;
  data: ChecklistItem[];
}

export interface CancelBookingPayload {
  reason: string;
}

export interface DisputeBookingPayload {
  reason: string;
}

export interface StandardActionResponse {
  status: string;
  message: string;
}

/**
 * Calculate Booking Price (Public endpoint)
 */
export async function calculateBookingPrice(
  payload: BookingCalculatePayload
): Promise<BookingCalculateResponse> {
  return apiFetch<BookingCalculateResponse>("/bookings/calculate", {
    method: "POST",
    auth: false,
    body: JSON.stringify(payload),
  });
}

/**
 * Create a new booking
 */
export async function createBooking(
  payload: CreateBookingPayload
): Promise<BookingDetailResponse> {
  return apiFetch<BookingDetailResponse>("/bookings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * List all renter bookings (supports status filter)
 */
export async function listBookings(status?: string): Promise<ListBookingsResponse> {
  const path = status ? `/bookings?status=${encodeURIComponent(status)}` : "/bookings";
  const res = await apiFetch<{ success: boolean; data: unknown }>(path);
  return { success: res.success, data: extractBookingsList(res.data) };
}

/**
 * Get Renter's own bookings
 */
export async function getMyBookings(): Promise<ListBookingsResponse> {
  const res = await apiFetch<{ success: boolean; data: unknown }>("/bookings/my");
  return { success: res.success, data: extractBookingsList(res.data) };
}

/**
 * Get a specific booking by ID
 */
export async function getBookingById(id: string): Promise<BookingDetailResponse> {
  return apiFetch<BookingDetailResponse>(`/bookings/${id}`);
}

/**
 * Get Booking Receipt
 */
export async function getBookingReceipt(id: string): Promise<ReceiptResponse> {
  return apiFetch<ReceiptResponse>(`/bookings/${id}/receipt`);
}

/**
 * Get GPS-gated Smart Lock PIN
 */
export async function getSmartLockPin(
  id: string,
  lat: number,
  lng: number
): Promise<SmartLockPinResponse> {
  const query = new URLSearchParams({ lat: String(lat), lng: String(lng) }).toString();
  return apiFetch<SmartLockPinResponse>(`/bookings/${id}/lock/pin?${query}`);
}

/**
 * Get Arrival Checklist for a booking
 */
export async function getBookingChecklist(id: string): Promise<BookingChecklistResponse> {
  return apiFetch<BookingChecklistResponse>(`/bookings/${id}/checklist/arrival/renter`);
}

/**
 * Cancel Booking
 */
export async function cancelBooking(
  id: string,
  payload: CancelBookingPayload
): Promise<StandardActionResponse> {
  return apiFetch<StandardActionResponse>(`/bookings/${id}/cancel`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Dispute Booking
 */
export async function disputeBooking(
  id: string,
  payload: DisputeBookingPayload
): Promise<StandardActionResponse> {
  return apiFetch<StandardActionResponse>(`/bookings/${id}/dispute`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface UseMawsemTokenPayload {
  booking_id: string;
}

export interface UseMawsemTokenResponse {
  success: boolean;
  message?: string;
}

/**
 * Use MAWSEM Token for a booking
 */
export async function useMawsemToken(
  payload: UseMawsemTokenPayload
): Promise<UseMawsemTokenResponse> {
  return apiFetch<UseMawsemTokenResponse>("/mawsem/tokens/use", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
