export interface BookingPayload {
  propertyId: string;
  checkIn: string; // ISO date string
  checkOut: string; // ISO date string
  guests: number;
}

export interface BookingPriceBreakdown {
  nights: number;
  pricePerNight: number;
  subtotal: number;
  serviceFee: number; // cleaning fee
  vat: number;        // 14% VAT on (subtotal + serviceFee)
  total: number;
}

export interface BookingResponse {
  id: string;
  bookingRef: string;
  status: "confirmed" | "pending" | "failed";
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