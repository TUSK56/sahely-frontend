import type { ActiveBookingDetail } from "./types";

// Replace with GET /api/owner/bookings/active/:id when the endpoint is available.
export const MOCK_ACTIVE_BOOKING_DETAILS: ActiveBookingDetail[] = [
  {
    id: "b1",
    images: [
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80",
      "https://images.unsplash.com/photo-1602002418082-a4443e081dd1?w=1200&q=80",
    ],
    badgeLabel: "Checked In",
    propertyName: "Lagoon Retreat",
    location: "Marsail",
    quickFacts: [
      { label: "Villa" },
      { label: "280 m²" },
      { label: "4 Beds" },
      { label: "3 Baths" },
      { label: "4 Guests" },
      { label: "2 Floors" },
    ],
    guest: {
      name: "Nour Adel",
      avatarUrl: "https://randomuser.me/api/portraits/women/68.jpg",
      rating: 4.8,
      statusNote: "Checked in today",
    },
    orderNo: "SHLY-7134",
    checkIn: "Jun 14 · 3:00 PM",
    checkOut: "Jun 18 · 11:00 AM",
    guestsBreakdown: "4 adults, 2 children",
    payout: 22400,
    showRateGuest: true,
  },
  {
    id: "b2",
    images: [
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80",
    ],
    badgeLabel: "Checked In",
    propertyName: "Azure Beach Villa",
    location: "Hacienda Bay",
    quickFacts: [
      { label: "Villa" },
      { label: "320 m²" },
      { label: "4 Beds" },
      { label: "3 Baths" },
      { label: "6 Guests" },
      { label: "3 Floors" },
    ],
    guest: {
      name: "Karim Fouad",
      avatarUrl: "https://randomuser.me/api/portraits/men/54.jpg",
      rating: 4.6,
      statusNote: "2 nights left",
    },
    orderNo: "SHLY-7108",
    checkIn: "Jun 15 · 3:00 PM",
    checkOut: "Jun 17 · 11:00 AM",
    guestsBreakdown: "3 adults",
    payout: 18000,
    showRateGuest: true,
  },
];
