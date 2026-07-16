import type { ChecklistItem } from "../bookingService";

export type { ChecklistItem };

// TEMP: forces useArrivalChecklist to skip the real API and always show the
// mock data below, so the "all-bookings" checklist design can be reviewed
// before the backend response shape is confirmed. Set to false (or delete
// this flag and its usage in useArrivalChecklist.ts) once verified against
// GET /bookings/:id/checklist/arrival/renter.
export const USE_MOCK_CHECKLIST = true;

// Used when GET /bookings/:id/checklist/arrival/renter is unavailable, or
// when there's no bookingId to fetch for (e.g. the Active Booking mock
// stay). Shared between the Active Booking page and the All Bookings page
// so both surfaces fall back consistently.
export const FALLBACK_CHECKLIST: ChecklistItem[] = [
  { id: 1, label: "Pool clean & usable", checked: true },
  {
    id: 2,
    label: "WiFi works (5G)",
    checked: true,
    meta: "Records 94.7 Mbps ↓",
  },
  { id: 3, label: "AC in all rooms", checked: true },
  { id: 4, label: "5 beds made & linens fresh", checked: true },
  { id: 5, label: "Beach access tags (4)", checked: false },
  { id: 6, label: "Kitchen fully equipped", checked: false },
];
