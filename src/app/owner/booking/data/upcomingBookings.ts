import type { UpcomingBooking } from "./types";

// Replace with GET /api/owner/bookings?status=upcoming when the endpoint is available.
export const MOCK_UPCOMING_BOOKINGS: UpcomingBooking[] = [
  {
    id: "b1",
    propertyName: "Azure Beach Villa",
    propertyInfo: "Hacienda Bay",
    image:
      "https://images.unsplash.com/photo-1602002418082-a4443e081dd1?w=1200&q=80",
    hostName: "Omar Khalil",
    hostAvatar: "https://randomuser.me/api/portraits/men/32.jpg",
    rating: 4.9,
    trips: 12,
    dateRange: "Sun 21-25",
    guestsInfo: "4 guests · 24 2C",
    price: 10000,
  },
  {
    id: "b2",
    propertyName: "Golden Dunes",
    propertyInfo: "Marassi",
    image:
      "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200&q=80",
    imageGrayscale: true,
    hostName: "Sara Mansour",
    hostAvatar: "https://randomuser.me/api/portraits/women/44.jpg",
    rating: 4.8,
    trips: 8,
    dateRange: "Sat 24",
    guestsInfo: "3 guests",
    price: 13200,
  },
];
