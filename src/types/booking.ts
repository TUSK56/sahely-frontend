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