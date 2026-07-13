import { apiFetch } from "@/src/lib/api/client";

// Types matching the backend API conventions (snake_case)
export interface BookingCalculatePayload {
  property_id: string;
  check_in: string; // ISO string or YYYY-MM-DD
  check_out: string;
  number_of_guests: number;
}

export interface BookingCalculateResponse {
  status: string;
  data: {
    nights: number;
    price_per_night: number;
    subtotal: number;
    service_fee: number;
    vat: number;
    total: number;
    currency: string;
  };
}

export interface CreateBookingPayload {
  property_id: string;
  check_in: string;
  check_out: string;
  number_of_guests: number;
}

export interface BookingItemResponse {
  id: string;
  booking_ref: string;
  property_id: string;
  property_name: string;
  property_image?: string;
  location?: string;
  check_in: string;
  check_out: string;
  number_of_guests: number;
  total_price: number;
  currency: string;
  status: "pending" | "confirmed" | "cancelled" | "completed" | "disputed";
  created_at: string;
}

export interface ListBookingsResponse {
  status: string;
  data: BookingItemResponse[];
}

export interface BookingDetailResponse {
  status: string;
  data: BookingItemResponse & {
    wifi_code?: string;
    check_in_time?: string;
    check_out_time?: string;
    host_name?: string;
    host_avatar?: string;
    description?: string;
    beds?: number;
    baths?: number;
  };
}

export interface ReceiptResponse {
  status: string;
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
  return apiFetch<ListBookingsResponse>(path);
}

/**
 * Get Renter's own bookings
 */
export async function getMyBookings(): Promise<ListBookingsResponse> {
  return apiFetch<ListBookingsResponse>("/bookings/my");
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
