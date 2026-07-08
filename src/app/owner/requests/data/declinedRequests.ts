import type { DeclinedRequest } from "./types";

// Replace with GET /api/owner/requests?status=declined when the endpoint is available.
export const MOCK_DECLINED_REQUESTS: DeclinedRequest[] = [
  {
    id: "r5",
    guestName: "Tarek Sami",
    guestAvatar: "https://randomuser.me/api/portraits/men/76.jpg",
    rating: 3.8,
    verified: true,
    propertyName: "Azure Villa",
    dateRange: "Jul 2-6",
    guestsInfo: "6 guests",
    price: 27000,
    reason: "exceeded max guests & low guest rating.",
  },
  {
    id: "r6",
    guestName: "Mariam Saad",
    guestAvatar: "https://randomuser.me/api/portraits/women/22.jpg",
    rating: 0,
    verified: true,
    propertyName: "Golden Dunes",
    dateRange: "Aug 1-3",
    guestsInfo: "2 guests",
    price: 9600,
    reason: "dates no longer available.",
  },
];
