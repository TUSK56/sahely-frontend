import type { ActiveBooking } from "./types";

// Replace with GET /api/owner/bookings?status=active when the endpoint is available.
export const MOCK_ACTIVE_BOOKINGS: ActiveBooking[] = [
  {
    id: "b1",
    propertyName: "Lagoon Retreat",
    propertyInfo: "Marina",
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80",
    hostName: "Nour Adel",
    hostAvatar: "https://randomuser.me/api/portraits/women/68.jpg",
    rating: 4.8,
    statusNote: "Checked in today",
    dateRange: "Jun 14-18",
    guestsInfo: "4 guests",
    price: 22400,
  },
  {
    id: "b2",
    propertyName: "Azure Beach Villa",
    propertyInfo: "Hacienda Bay",
    image:
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80",
    hostName: "Karim Fouad",
    hostAvatar: "https://randomuser.me/api/portraits/men/54.jpg",
    rating: 4.6,
    statusNote: "2 nights left",
    dateRange: "Jun 15-17",
    guestsInfo: "3 guests",
    price: 18000,
    showRateGuest: true,
  },
];
