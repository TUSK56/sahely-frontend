import { apiFetch } from "@/src/lib/api/client";
import { piastresToEgp } from "@/src/lib/utils";
import type { BookingCalculation, BookingPriceBreakdown } from "@/src/types/booking";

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
    // Money fields are EGP decimal strings (e.g. "8400.00") — confirmed live.
    // There is no `service_fee` field at all (a prior assumption here was
    // wrong); `vat` and `security_deposit` are the only two with a
    // `_piastres` integer sibling, and those siblings are never used for
    // display, only the EGP strings are. Confirmed live example:
    // { base_amount: "8400.00", vat: "1176.00", vat_piastres: 117600,
    //   security_deposit: "2100.00", security_deposit_piastres: 210000,
    //   total_charged: "11676.00", owner_payout: "7140.00" } — and
    // total_charged === base_amount + vat + security_deposit exactly.
    base_amount: string;
    vat: string;
    vat_piastres: number;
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
// `status` is widened to `string` rather than the narrower assumed union
// below — confirmed live (via the owner calendar endpoint, which returns raw
// Booking entities) that real values are uppercase ("CONFIRMED", "CANCELLED",
// "PENDING_OWNER_APPROVAL", ...), not the lowercase guesses the old union
// listed, so comparisons must match that real casing exactly.
export interface BookingItemResponse {
  id: string;
  bookingRef: string;
  propertyId: string;
  // Mirrors the backend's own field name — the API returns this as `title`,
  // not `propertyName`, so the frontend model doesn't invent an alias for it.
  title: string;
  propertyImage?: string;
  location?: string;
  checkIn: string;
  checkOut: string;
  // Full check-in/check-out datetime, distinct from the date-only checkIn/
  // checkOut above — confirmed live on the sibling /properties/mine/renters
  // endpoint's RenterBooking type (checkInAt/checkOutAt alongside checkIn/
  // checkOut), not independently confirmed on this endpoint. Optional: falls
  // back to checkIn/checkOut themselves (already treated as full timestamps
  // elsewhere in this app) wherever CheckInDateTime/CheckOutDateTime is
  // computed, instead of assuming a property-level check-in-time field that
  // doesn't exist anywhere in this codebase's Property type.
  checkInAt?: string;
  checkOutAt?: string;
  numberOfGuests: number;
  totalPrice: number;
  currency: string;
  status: string;
  // Confirmed live alongside `status` on the same Booking entity (e.g.
  // "PENDING", "PAID", "EXPIRED") — the source of truth for whether a booking
  // still needs to be paid, independent of its approval status.
  paymentStatus: string;
  createdAt: string;
  // Only populated when the raw entity carries the piastres-based breakdown
  // fields (baseAmount/serviceFee/securityDepositPiastres/totalCharged) —
  // confirmed live on GET /bookings/my's list items. Reuses the exact same
  // shape POST /bookings/calculate produces so any consumer of a price
  // breakdown (e.g. an Order-Summary-style display) works from either source
  // without a second type.
  priceBreakdown?: BookingPriceBreakdown;
  // Raw pass-through fields, kept alongside the derived fields above instead
  // of replacing them — same raw Booking-entity fields already confirmed
  // present elsewhere (renter/baseAmount/serviceFee/totalCharged mirror the
  // owner-side entity in ownerBookingsService.ts; vatPiastres is the camelCase
  // sibling of the confirmed vat_piastres field on /bookings/calculate).
  // Optional since only used by the receipt modal, which has no dedicated
  // API of its own and must read these straight off the booking entity.
  renter?: { firstName?: string; lastName?: string };
  reference?: string;
  baseAmount?: number;
  serviceFee?: number;
  vatPiastres?: number;
  totalCharged?: number;
  securityDepositPiastres?: number;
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
  if (Array.isArray(data)) return data.map(normalizeBookingItem);
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data.map(normalizeBookingItem);
    if (Array.isArray(obj.bookings)) return obj.bookings.map(normalizeBookingItem);
    if (Array.isArray(obj.items)) return obj.items.map(normalizeBookingItem);
  }
  return [];
}

/**
 * Booking money fields are already EGP on this backend (decimal strings like
 * `nightlyRate`/`total_charged`, never piastres) — confirmed live via
 * `/bookings/calculate`. What's NOT confirmed is the exact field name per
 * endpoint: `POST /bookings`'s create response was confirmed live to use
 * `total_charged_egp` (snake_case), not `totalPrice` (camelCase), directly
 * contradicting this file's own "confirmed live: checkIn/checkOut" comment —
 * that confirmation evidently didn't cover every field on every endpoint.
 * Every consumer of a booking entity (create, list, detail) goes through this
 * one normalizer instead of trusting one assumed shape independently, so a
 * naming mismatch on any single endpoint gets caught here once, not silently
 * as `undefined` in five different pages.
 */
function normalizeBookingItem(raw: unknown): BookingItemResponse {
  const r = (raw ?? {}) as Record<string, unknown>;

  // `GET /bookings/my`'s real list items (confirmed live) carry the total as
  // `totalCharged` in piastres — a different field, and a different unit,
  // from the `total_charged_egp` observed on `POST /bookings`'s create
  // response. Both are checked; the EGP-named fields win when present.
  const egpTotalCandidate = r.total_charged_egp ?? r.totalChargedEgp ?? r.total_charged;
  const totalPrice =
    typeof r.totalPrice === "number"
      ? r.totalPrice
      : egpTotalCandidate !== undefined
      ? Number(egpTotalCandidate)
      : typeof r.totalCharged === "number"
      ? piastresToEgp(r.totalCharged)
      : 0;

  // Only build a breakdown when the confirmed piastres fields are actually
  // present — never fabricate one from a partial/missing set.
  const hasPiastresBreakdown =
    typeof r.baseAmount === "number" &&
    typeof r.serviceFee === "number" &&
    typeof r.totalCharged === "number";
  let priceBreakdown: BookingPriceBreakdown | undefined;
  if (hasPiastresBreakdown) {
    const subtotal = piastresToEgp(r.baseAmount as number);
    const serviceFeeEgp = piastresToEgp(r.serviceFee as number);
    const securityDepositEgp = piastresToEgp(
      typeof r.securityDepositPiastres === "number" ? r.securityDepositPiastres : 0
    );
    const totalEgp = piastresToEgp(r.totalCharged as number);
    const checkInStr = String(r.checkIn ?? r.check_in ?? "");
    const checkOutStr = String(r.checkOut ?? r.check_out ?? "");
    const nights =
      typeof r.numberOfNights === "number"
        ? r.numberOfNights
        : Math.max(
            1,
            Math.round(
              (new Date(checkOutStr).getTime() - new Date(checkInStr).getTime()) / (1000 * 60 * 60 * 24)
            ) || 1
          );
    priceBreakdown = {
      nights,
      pricePerNight: nights > 0 ? subtotal / nights : 0,
      subtotal,
      serviceFee: serviceFeeEgp,
      securityDeposit: securityDepositEgp,
      // Exact remainder of backend-given numbers, never an assumed rate.
      otherFees: totalEgp - subtotal - serviceFeeEgp - securityDepositEgp,
      total: totalEgp,
    };
  }

  return {
    id: String(r.id ?? ""),
    // Confirmed: booking list/detail entities expose the human-readable code
    // as `reference` (receipt UI already reads `.reference`). `bookingRef` /
    // `booking_ref` kept as fallbacks for endpoints that use those names.
    bookingRef: String(
      r.bookingRef ?? r.booking_ref ?? r.reference ?? r.ref ?? ""
    ),
    propertyId: String(r.propertyId ?? r.property_id ?? ""),
    // Confirmed live: this endpoint's embedded property info comes back as
    // `title` — read as the backend names it, not renamed to `propertyName`.
    // `property_name`/`propertyName` kept only as defensive fallbacks in
    // case another booking endpoint ever uses a different name.
    title: String(r.title ?? r.propertyName ?? r.property_name ?? ""),
    propertyImage: (r.propertyImage ?? r.property_image) as string | undefined,
    location: r.location as string | undefined,
    checkIn: String(r.checkIn ?? r.check_in ?? ""),
    checkOut: String(r.checkOut ?? r.check_out ?? ""),
    checkInAt: (r.checkInAt ?? r.check_in_at) as string | undefined,
    checkOutAt: (r.checkOutAt ?? r.check_out_at) as string | undefined,
    numberOfGuests: Number(r.numberOfGuests ?? r.number_of_guests ?? 0),
    totalPrice: Number.isFinite(totalPrice) ? totalPrice : 0,
    currency: String(r.currency ?? "EGP"),
    status: String(r.status ?? "PENDING_OWNER_APPROVAL"),
    paymentStatus: String(r.paymentStatus ?? r.payment_status ?? "PENDING"),
    priceBreakdown,
    createdAt: String(r.createdAt ?? r.created_at ?? ""),
    renter: r.renter as { firstName?: string; lastName?: string } | undefined,
    reference: (r.reference ?? r.bookingRef ?? r.booking_ref ?? r.ref) as string | undefined,
    baseAmount: typeof r.baseAmount === "number" ? r.baseAmount : undefined,
    serviceFee: typeof r.serviceFee === "number" ? r.serviceFee : undefined,
    vatPiastres: typeof r.vatPiastres === "number" ? r.vatPiastres : undefined,
    totalCharged: typeof r.totalCharged === "number" ? r.totalCharged : undefined,
    securityDepositPiastres: typeof r.securityDepositPiastres === "number" ? r.securityDepositPiastres : undefined,
  };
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

// NOT confirmed live (unlike this file's other endpoints) — the field names
// below match what useDoorAccess.ts actually reads off the response
// (`data.pin`, `data.valid_from`/`valid_until`, `data.distance_meters`,
// `data.booking_id`, `data.instructions`), not what this interface used to
// declare (`code`, `check_in_at`/`check_out_at`, `distance_km`, no
// `booking_id`/`instructions`) — that mismatch was silently bridged by an
// `as unknown as SmartLockPinResponse` cast in the hook, so the compiler
// never caught it. If GET /bookings/:id/lock/pin's real shape turns out to
// still be the old field names, the PIN reveal in useDoorAccess is broken
// (`typeof data.pin !== "string"` would always throw) — verify against a
// live call before trusting either shape.
export interface SmartLockPinResponse {
  status: string;
  data: {
    booking_id?: string;
    pin: string;
    valid_from?: string;
    valid_until?: string;
    distance_meters?: number;
    instructions?: string;
  };
}

export interface ChecklistItem {
  id: number;
  // Backend identifier for this checklist item (e.g. "property_as_described") —
  // echoed back verbatim as `item_id` when submitting the arrival checklist.
  // Read defensively below since the GET response's exact field naming
  // (`item_id` vs `itemId`) isn't confirmed.
  itemId?: string;
  label: string;
  checked: boolean;
  meta?: string;
  // Per-item notes, if the backend/UI ever attaches any — empty string when none,
  // never omitted, to match the submission contract below.
  notes?: string;
}

export interface BookingChecklistResponse {
  status: string;
  data: ChecklistItem[];
}

export interface ArrivalChecklistSubmissionItem {
  item_id: string;
  checked: boolean;
  notes: string;
}

export interface SubmitArrivalChecklistPayload {
  items: ArrivalChecklistSubmissionItem[];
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
 * Normalizes POST /bookings/calculate's response `data` into the shared
 * BookingCalculation shape. Every field is a direct backend value (parsed
 * from its EGP decimal string) except `pricePerNight`, an exact division of
 * baseAmount by nights purely for the "EGP x per night" label. Extracted
 * here so every caller of this endpoint (the renter's own date-picker
 * booking flow, or any other page quoting a fixed property/date/guest
 * combination) parses the response the same way instead of re-deriving it.
 */
export function parseBookingCalculation(
  data: BookingCalculateResponse["data"]
): BookingCalculation {
  const baseAmount = Number(data.base_amount);
  const nights = data.number_of_nights;
  return {
    nights,
    guests: data.number_of_guests,
    baseAmount,
    pricePerNight: nights > 0 ? baseAmount / nights : 0,
    vat: Number(data.vat),
    securityDeposit: Number(data.security_deposit),
    totalCharged: Number(data.total_charged),
    ownerPayout: Number(data.owner_payout),
  };
}

/**
 * `POST /bookings` does NOT return the booking flat under `data` like
 * `GET /bookings/:id` does (confirmed live) — it wraps the created booking
 * under `data.booking` alongside a sibling `data.payment` object (which only
 * carries `booking_id` as a cross-reference, not booking fields). Reading
 * `data.id` instead of `data.booking.id` silently yields `undefined`, which
 * is what caused the immediately-following wallet-pay call to send no
 * `booking_id` at all.
 */
export interface CreateBookingResponse {
  success: boolean;
  data: {
    booking?: BookingItemResponse;
    payment?: {
      booking_id: string;
    };
  };
}

/**
 * Create a new booking
 */
export async function createBooking(
  payload: CreateBookingPayload
): Promise<CreateBookingResponse> {
  const res = await apiFetch<{
    success: boolean;
    data: { booking: unknown; payment?: { booking_id: string } };
  }>("/bookings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return {
    success: res.success,
    data: {
      booking: res.data?.booking ? normalizeBookingItem(res.data.booking) : undefined,
      payment: res.data?.payment,
    },
  };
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
  const res = await apiFetch<{ success: boolean; data: unknown }>(`/bookings/${id}`);
  const raw = (res.data ?? {}) as Record<string, unknown>;
  return {
    success: res.success,
    data: {
      ...normalizeBookingItem(raw),
      wifiCode: (raw.wifiCode ?? raw.wifi_code) as string | undefined,
      checkInTime: (raw.checkInTime ?? raw.check_in_time) as string | undefined,
      checkOutTime: (raw.checkOutTime ?? raw.check_out_time) as string | undefined,
      hostName: (raw.hostName ?? raw.host_name) as string | undefined,
      hostAvatar: (raw.hostAvatar ?? raw.host_avatar) as string | undefined,
      description: raw.description as string | undefined,
      beds: raw.beds as number | undefined,
      baths: raw.baths as number | undefined,
    },
  };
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
  const res = await apiFetch<{ status: string; data: unknown }>(
    `/bookings/${id}/checklist/arrival/renter`
  );
  const rawItems = Array.isArray(res.data) ? res.data : [];
  return {
    status: res.status,
    data: rawItems.map((raw) => {
      const r = (raw ?? {}) as Record<string, unknown>;
      return {
        ...(raw as ChecklistItem),
        itemId: typeof r.item_id === "string" ? r.item_id : (r.itemId as string | undefined),
        notes: typeof r.notes === "string" ? r.notes : "",
      };
    }),
  };
}

/**
 * Submit Arrival Checklist (Renter)
 */
export async function submitArrivalChecklist(
  bookingId: string,
  payload: SubmitArrivalChecklistPayload
): Promise<StandardActionResponse> {
  return apiFetch<StandardActionResponse>(
    `/bookings/${bookingId}/checklist/arrival/renter`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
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
// Mirrors the backend's calculateRefundPercent exactly (confirmed live) — a
// client-side PREVIEW only, shown before the user confirms cancellation.
// The backend remains the source of truth: this never determines the actual
// refund, which is computed server-side in POST /bookings/:id/cancel and
// returned as `refund` in that response.
export interface CancellationPreview {
  refundPercent: number;
  isMawsemGrace: boolean;
  isGracePeriod: boolean;
}

export function previewCancellationRefund(
  booking: Pick<BookingItemResponse, "checkIn" | "createdAt">,
  mawsemTokenApplied: boolean
): CancellationPreview {
  const now = new Date();
  const checkIn = new Date(booking.checkIn);
  const createdAt = new Date(booking.createdAt);

  const hoursSinceBooking = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
  const hoursUntilCheckIn = (checkIn.getTime() - now.getTime()) / (1000 * 60 * 60);
  const daysUntilCheckIn = hoursUntilCheckIn / 24;
  const bookingLeadDays = (checkIn.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24);

  // MAWSEM free-cancellation token: 100% if cancelling 48h+ before check-in.
  if (mawsemTokenApplied && hoursUntilCheckIn >= 48) {
    return { refundPercent: 100, isMawsemGrace: true, isGracePeriod: false };
  }

  // Grace period: within 1 hour of booking confirmation, any booking.
  if (hoursSinceBooking <= 1) {
    return { refundPercent: 100, isMawsemGrace: false, isGracePeriod: true };
  }

  // Last-minute booking (made under 7 days before check-in): 0% after grace hour.
  if (bookingLeadDays < 7) {
    return { refundPercent: 0, isMawsemGrace: false, isGracePeriod: false };
  }

  // Booked 7+ days ahead — tiered by how close to check-in the cancellation is.
  if (daysUntilCheckIn >= 7) {
    return { refundPercent: 80, isMawsemGrace: false, isGracePeriod: false };
  }
  if (daysUntilCheckIn >= 3) {
    return { refundPercent: 50, isMawsemGrace: false, isGracePeriod: false };
  }
  return { refundPercent: 0, isMawsemGrace: false, isGracePeriod: false };
}