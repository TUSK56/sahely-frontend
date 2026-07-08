import type { RequestDetail } from "./types";

// Replace with GET /api/owner/requests/:id when the endpoint is available.
export const MOCK_REQUEST_DETAILS: RequestDetail[] = [
  {
    id: "r1",
    guestName: "Omar Khalil",
    guestAvatar: "https://randomuser.me/api/portraits/men/32.jpg",
    rating: 4.9,
    staysCount: 12,
    reviewCount: 8,
    idVerified: true,
    propertyName: "Azure Beach Villa",
    dateRange: "Jun 21 - 25 · 4 nights",
    guestsBreakdown: "4 · 2 adults, 2 children",
    childrenAges: "9 & 6",
    orderNo: "SHLY-8842",
    payout: 18000,
    guestNote:
      "Traveling with two kids, would love an early check-in if possible. Thank you!",
    hostReview: {
      rating: 5,
      text: "Spotless and respectful guest. Highly recommended. Communication was flawless throughout the entire stay.",
      authorName: "Host M.",
      authorAvatar: "https://randomuser.me/api/portraits/men/50.jpg",
    },
  },
  {
    id: "r2",
    guestName: "Sara Mansour",
    guestAvatar: "https://randomuser.me/api/portraits/women/44.jpg",
    rating: 4.8,
    staysCount: 3,
    reviewCount: 2,
    idVerified: true,
    propertyName: "Golden Dunes",
    dateRange: "Jul 2 - 4 · 2 nights",
    guestsBreakdown: "2 · 2 adults",
    childrenAges: "—",
    orderNo: "SHLY-8851",
    payout: 15200,
    guestNote: "Looking forward to a relaxing weekend getaway.",
    hostReview: {
      rating: 4,
      text: "Great guest, left the place clean and tidy.",
      authorName: "Host K.",
      authorAvatar: "https://randomuser.me/api/portraits/women/60.jpg",
    },
  },
];
