"use client";

import { BookingStayView, type StayDetails } from "../components/BookingStayView";

// Replace with GET /api/bookings/active when the endpoint is available
const ACTIVE_STAY: StayDetails = {
  propertyId: "villa-azur-hacienda",
  bedrooms: 4,
  bathrooms: 3,
  guestCount: 6,
};

export default function ActiveBookingPage() {
  return (
    <BookingStayView
      stay={ACTIVE_STAY}
      activeTabLabel="Active"
      notFoundMessage="No active stay found."
    />
  );
}
