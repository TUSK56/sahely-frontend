export interface BookingPayload {
  propertyId: string;
  checkIn: string; // ISO date string
  checkOut: string; // ISO date string
  guests: number;
}

// This is GET /bookings/my's embedded breakdown shape specifically (built in
// normalizeBookingItem from that endpoint's own baseAmount/serviceFee/
// securityDepositPiastres/totalCharged fields, confirmed live there) — NOT
// POST /bookings/calculate's shape, which is a different endpoint with a
// different real field set (base_amount/vat/security_deposit/total_charged/
// owner_payout, no service_fee at all — see BookingCalculation below). The
// two were previously conflated under this one type, which is exactly what
// led a VAT display to read a nonexistent `.vat` field and print "NaN".
export interface BookingPriceBreakdown {
  nights: number;
  pricePerNight: number;
  subtotal: number;        // baseAmount
  serviceFee: number;      // serviceFee
  securityDeposit: number; // securityDepositPiastres, converted to EGP
  otherFees: number;       // totalCharged - subtotal - serviceFee - securityDeposit (unlabeled remainder, if any)
  total: number;           // totalCharged, verbatim — never recomputed client-side
}

// POST /bookings/calculate's response, verbatim — confirmed live. Every
// field is a direct backend value (parsed from its EGP decimal string);
// nothing here is computed, assumed, or derived client-side except
// pricePerNight, which is an exact division of two real fields (baseAmount
// / nights) purely for the "EGP x per night" label — it never feeds into
// vat/securityDeposit/totalCharged. Only `vat` and `securityDeposit` have
// `_piastres` integer siblings on the raw response — those are never used
// for display, only the EGP decimal strings are.
export interface BookingCalculation {
  nights: number;
  guests: number;
  baseAmount: number;    // base_amount
  pricePerNight: number; // baseAmount / nights — exact, display-only
  vat: number;           // vat
  securityDeposit: number; // security_deposit
  totalCharged: number;  // total_charged
  ownerPayout: number;   // owner_payout — owner-facing figure; renter-facing UI doesn't render it
}

export interface BookingResponse {
  id: string;
  bookingRef: string;
  // The real backend status, passed through as-is — never collapsed/overridden
  // into an invented subset. Widened to `string` (not a lowercase union):
  // confirmed live that real values are uppercase (e.g. "PENDING_OWNER_APPROVAL",
  // "CONFIRMED", "CANCELLED"), matching BookingItemResponse["status"].
  status: string;
  propertyId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  currency: string;
}

export type DoorLockStatus = "locked" | "unlocked";

export interface DoorAccessInfo {
  propertyId: string;
  code: string; // keypad passcode, revealed once the guest is in range
  unlockRadiusKm: number; // proximity threshold that reveals the passcode
  checkInAt: string; // ISO datetime
  checkOutAt: string; // ISO datetime — passcode stays valid until checkout
}