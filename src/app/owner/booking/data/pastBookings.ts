import type { PastBooking } from "./types";

// Replace with GET /api/owner/bookings?status=past when the endpoint is available.
export const MOCK_PAST_BOOKINGS: PastBooking[] = [
  {
    id: "b1",
    propertyName: "Golden Dunes",
    propertyInfo: "Merghab",
    image: "/images/bookingPast.png",
    hostName: "Hana Tarek",
    hostAvatar: "https://randomuser.me/api/portraits/women/65.jpg",
    rating: 0,
    statusNote: "Checked out Jun 11",
    dateRange: "Jun 8-11",
    guestsInfo: "2 guests",
    price: 11400,
    guestRating: 5,
    starsEarned: 3,
  },
  {
    id: "b2",
    propertyName: "Lagoon Retreat",
    propertyInfo: "Marsail",
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80",
    hostName: "Youssef Adel",
    hostAvatar: "https://randomuser.me/api/portraits/men/45.jpg",
    rating: 0,
    statusNote: "Handed out Mar 24",
    dateRange: "May 20-24",
    guestsInfo: "5 guests",
    price: 24000,
    showRateGuest: true,
  },
];
