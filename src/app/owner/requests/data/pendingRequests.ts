import type { PendingRequest } from "./types";

// Replace with GET /api/owner/requests?status=pending when the endpoint is available.
export const MOCK_PENDING_REQUESTS: PendingRequest[] = [
  {
    id: "r1",
    guestName: "Omar Khalil",
    guestAvatar: "https://randomuser.me/api/portraits/men/32.jpg",
    rating: 4.9,
    verified: true,
    propertyName: "Azure Beach Villa",
    stays: 12,
    dateRange: "Jun 21-25",
    guestsInfo: "4 guests · 2A 2C",
    price: 18000,
    aiInsight: "Strong guest — 5★ history, no violations. Low risk.",
    showHelperCaption: true,
  },
  {
    id: "r2",
    guestName: "Sara Mansour",
    guestAvatar: "https://randomuser.me/api/portraits/women/44.jpg",
    rating: 4.8,
    propertyName: "Golden Dunes",
    stays: 3,
    dateRange: "Jul 2-4",
    guestsInfo: "2 guests",
    price: 15200,
  },
];
