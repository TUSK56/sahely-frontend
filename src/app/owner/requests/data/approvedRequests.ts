import type { ApprovedRequest } from "./types";

// Replace with GET /api/owner/requests?status=approved when the endpoint is available.
export const MOCK_APPROVED_REQUESTS: ApprovedRequest[] = [
  {
    id: "r3",
    guestName: "Nour Adel",
    guestAvatar: "https://randomuser.me/api/portraits/women/68.jpg",
    rating: 4.8,
    verified: true,
    propertyName: "Azure Villa",
    dateRange: "Jun 14-18",
    guestsInfo: "4 guests · 2A 2C",
    price: 22400,
    statusNote: "Checked in",
    statusBadge: "Active",
  },
  {
    id: "r1",
    guestName: "Omar Khalil",
    guestAvatar: "https://randomuser.me/api/portraits/men/32.jpg",
    rating: 4.9,
    verified: true,
    propertyName: "Golden Dunes",
    dateRange: "Jun 21-25",
    guestsInfo: "2 guests",
    price: 18000,
    statusNote: "Pays on check-in",
    statusBadge: "Upcoming",
  },
  {
    id: "r4",
    guestName: "Hana Tarek",
    guestAvatar: "https://randomuser.me/api/portraits/women/65.jpg",
    rating: 4.8,
    propertyName: "Golden Dunes",
    dateRange: "Jun 8-11",
    guestsInfo: "3 guests",
    price: 11400,
    statusNote: "Stay completed",
    statusBadge: "Done",
  },
];
