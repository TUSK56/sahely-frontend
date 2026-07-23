export interface BookingPayload {
  propertyId: string;
  checkIn: string; // ISO date string
  checkOut: string; // ISO date string
  guests: number;
}

// Every field here is either a direct backend value (from POST /bookings/calculate)
// or an exact arithmetic remainder of backend values — never an independently
// assumed rate. `total` is always the backend's own `total_charged`, verbatim.
export interface BookingPriceBreakdown {
  nights: number;
  pricePerNight: number;
  subtotal: number;        // base_amount
  serviceFee: number;      // service_fee (cleaning fee)
  securityDeposit: number; // security_deposit
  otherFees: number;       // total - subtotal - serviceFee - securityDeposit (unlabeled backend charges, if any)
  total: number;           // total_charged, verbatim — never recomputed client-side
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