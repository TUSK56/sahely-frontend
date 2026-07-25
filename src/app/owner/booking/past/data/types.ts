export interface PastQuickFact {
  label: string;
}

export interface PastChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface PastBookingDetail {
  id: string;
  images: string[];
  badgeLabel: string;
  propertyName: string;
  location: string;
  quickFacts: PastQuickFact[];
  guest: {
    name: string;
    statusNote: string;
    staysCount?: number;
  };
  orderNo: string;
  checkIn: string;
  checkOut: string;
  guestsBreakdown: string;
  payout: number;
  checklistNote: string;
  checklist: PastChecklistItem[];
  guestRating?: number;
  starsEarned?: number;
  showRateGuest?: boolean;
}
