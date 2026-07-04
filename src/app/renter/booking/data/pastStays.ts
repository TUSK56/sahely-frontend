import type { PastStay } from "../components/PastStayCard";

// Replace with GET /api/bookings?status=past when the endpoint is available.
// Shared between the bookings overview (My Bookings > Past Stays) and the
// full past-stays page so both surfaces show the same data.
export const MOCK_PAST_STAYS: PastStay[] = [
  {
    id: "b5",
    propertyName: "Seashell Premium Loft",
    location: "North Coast, Egypt",
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=1200&q=80",
    bookingNumber: "SAHLY-6982",
    checkIn: "May 22, 2:00 PM",
    checkOut: "May 28, 11:00 AM",
    guests: "3 Adults",
    nights: 6,
    pricePerNight: 3200,
    cleaningPlusVat: 2100,
    included: ["Pool", "WiFi", "Smart Lock"],
  },
  {
    id: "b4",
    propertyName: "Marassi North Shell",
    location: "North Coast, Egypt",
    image: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=1200&q=80",
    bookingNumber: "SAHLY-6540",
    checkIn: "Jun 10, 1:00 PM",
    checkOut: "Jun 15, 11:00 AM",
    guests: "4 Adults",
    nights: 5,
    pricePerNight: 4100,
    cleaningPlusVat: 2300,
    included: ["Pool", "WiFi", "Beach Access"],
  },
];
