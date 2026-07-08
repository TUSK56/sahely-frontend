import type { PastBookingDetail } from "./types";

// Replace with GET /api/owner/bookings/past/:id when the endpoint is available.
export const MOCK_PAST_BOOKING_DETAILS: PastBookingDetail[] = [
  {
    id: "b1",
    images: [
      "/images/bookingPast.png",
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1200&q=80",
    ],
    badgeLabel: "Done",
    propertyName: "Golden Dunes",
    location: "Merghab",
    quickFacts: [
      { label: "Villa" },
      { label: "210 m²" },
      { label: "3 Beds" },
      { label: "2 Baths" },
      { label: "4 Guests" },
      { label: "2 Floors" },
    ],
    guest: {
      name: "Hana Tarek",
      statusNote: "checked out Jun 11",
      staysCount: 5,
    },
    orderNo: "SHLY-6820",
    checkIn: "Jun 8 · 3:00 PM",
    checkOut: "Jun 11 · 11:00 AM",
    guestsBreakdown: "2 adults",
    payout: 11400,
    checklistNote: "Can only be done in the first 24h after check-out — inspect & report damage.",
    checklist: [
      { id: "c1", label: "Property inspected", done: true },
      { id: "c2", label: "No damage reported", done: true },
      { id: "c3", label: "Deposit refunded", done: false },
      { id: "c4", label: "Feedback requested", done: false },
    ],
    starsEarned: 3,
    showRateGuest: true,
  },
  {
    id: "b2",
    images: [
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80",
    ],
    badgeLabel: "Done",
    propertyName: "Lagoon Retreat",
    location: "Marsail",
    quickFacts: [
      { label: "Villa" },
      { label: "280 m²" },
      { label: "4 Beds" },
      { label: "3 Baths" },
      { label: "5 Guests" },
      { label: "2 Floors" },
    ],
    guest: {
      name: "Youssef Adel",
      statusNote: "handed out Mar 24",
      staysCount: 3,
    },
    orderNo: "SHLY-6790",
    checkIn: "May 20 · 4:00 PM",
    checkOut: "May 24 · 12:00 PM",
    guestsBreakdown: "5 adults",
    payout: 24000,
    checklistNote: "Can only be done in the first 24h after check-out — inspect & report damage.",
    checklist: [
      { id: "c1", label: "Property inspected", done: true },
      { id: "c2", label: "No damage reported", done: false },
      { id: "c3", label: "Deposit refunded", done: false },
      { id: "c4", label: "Feedback requested", done: false },
    ],
    showRateGuest: true,
  },
];
