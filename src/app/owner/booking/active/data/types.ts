export interface ActiveQuickFact {
  label: string;
}

export interface ActiveBookingDetail {
  id: string;
  images: string[];
  badgeLabel: string;
  propertyName: string;
  location: string;
  quickFacts: ActiveQuickFact[];
  guest: {
    name: string;
    avatarUrl: string;
    rating: number;
    statusNote: string;
  };
  orderNo: string;
  checkIn: string;
  checkOut: string;
  guestsBreakdown: string;
  payout: number;
  showRateGuest?: boolean;
}
