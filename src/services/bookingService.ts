import type { BookingPayload, BookingResponse, DoorAccessInfo } from "@/src/types/booking";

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

// Replace with GET /api/bookings/:id/door-access when the endpoint is available
export async function getDoorAccess(propertyId: string): Promise<DoorAccessInfo> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const checkInAt = new Date();
  checkInAt.setDate(checkInAt.getDate() - 1);
  const checkOutAt = new Date(checkInAt);
  checkOutAt.setDate(checkOutAt.getDate() + 4);

  return {
    propertyId,
    code: "482917",
    unlockRadiusKm: 2,
    checkInAt: checkInAt.toISOString(),
    checkOutAt: checkOutAt.toISOString(),
  };
}

// Replace with POST /api/bookings/:id/door-access/verify when the endpoint is available.
// The signature (propertyId + entered code -> success) is what real API integration
// should preserve, so callers don't need to change when this becomes a real request.
export async function verifyDoorAccessCode(
  propertyId: string,
  enteredCode: string
): Promise<{ success: boolean }> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const access = await getDoorAccess(propertyId);
  return { success: enteredCode === access.code };
}
