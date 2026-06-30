import type { BookingPayload, BookingResponse } from "@/src/types/booking";

export async function createBooking(
  payload: BookingPayload
): Promise<BookingResponse> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  const ref = `SHLY-${Math.floor(1000 + Math.random() * 9000)}`;
  return {
    id: ref,
    bookingRef: ref,
    ...payload,
    status: "confirmed",
    totalPrice: 0,
    currency: "EGP",
  } as BookingResponse;
}
