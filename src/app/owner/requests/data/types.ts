export interface RequestBase {
  id: string;
  guestName: string;
  guestAvatar: string;
  rating: number;
  verified?: boolean;
  propertyName: string;
  dateRange: string;
  guestsInfo: string;
  price: number;
}

export interface PendingRequest extends RequestBase {
  stays: number;
  aiInsight?: string;
  showHelperCaption?: boolean;
}

export interface ApprovedRequest extends RequestBase {
  statusNote: string;
  statusBadge: "Active" | "Upcoming" | "Done";
}

export interface DeclinedRequest extends RequestBase {
  reason: string;
}

export interface HostReview {
  rating: number;
  text: string;
  authorName: string;
  authorAvatar: string;
}

export interface RequestDetail {
  id: string;
  guestName: string;
  guestAvatar: string;
  rating: number;
  staysCount: number;
  reviewCount: number;
  idVerified: boolean;
  propertyName: string;
  dateRange: string;
  guestsBreakdown: string;
  childrenAges: string;
  orderNo: string;
  payout: number;
  guestNote: string;
  hostReview: HostReview;
}
