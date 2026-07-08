export interface QuickFact {
  icon: "villa" | "area" | "beds" | "baths" | "guests" | "floors";
  label: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface BookingDetail {
  id: string;
  images: string[];
  badgeLabel: string;
  propertyName: string;
  location: string;
  quickFacts: QuickFact[];
  guest: {
    name: string;
    avatarUrl: string;
    rating: number;
    trips: number;
    joinedYear: number;
  };
  orderNo: string;
  checkIn: string;
  checkOut: string;
  guestsBreakdown: string;
  payout: number;
  checklistNote: string;
  checklist: ChecklistItem[];
}
