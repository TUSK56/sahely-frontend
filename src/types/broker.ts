export type BrokerPropertyStatus = "live" | "pending" | "issue" | "cancelled";

export interface BrokerPortfolioProperty {
  id: string;
  title: string;
  ownerName: string;
  image: string;
  status: BrokerPropertyStatus;
  bookings?: number;
  commission?: number;
  currency?: string;
  statusNote?: string;
}

export interface BrokerCommissionStat {
  status: BrokerPropertyStatus;
  label: string;
  count: number;
}

export interface BrokerPortfolioSummary {
  commissionEarned: number;
  currency: string;
  seasonLabel: string;
  stats: BrokerCommissionStat[];
  topEarners: BrokerPortfolioProperty[];
  notLive: BrokerPortfolioProperty[];
}

// Kept as the exact value returned by the backend (including null) — do not coerce
// this into a fixed "paid" | "pending" enum, since the real transactions endpoint can
// return `status: null` (or values outside "paid"/"pending") and callers must not
// invent a label for those cases.
export type CommissionStatus = string | null;

export interface BrokerCommissionTransaction {
  id: string;
  propertyName: string;
  date: string;
  amount: number;
  currency: string;
  status: CommissionStatus;
}

export interface BrokerTierInfo {
  name: string;
  ratePercent: number;
  avgCommission: number;
  currency: string;
  nextTierEta: string;
  progressPercent: number; // 0-100, progress toward the next tier
  progressCaption: string; // e.g. "45 properties to Elite (5%)"
}

export type BrokerWalletPeriod = "thisMonth" | "lastMonth";

export interface BrokerWalletPeriodStats {
  earned: number;
  pending: number;
  bookings: number;
}

export interface BrokerWalletSummary {
  availableBalance: number;
  pendingBalance: number;
  currency: string;
  isAccountVerified: boolean;
  clearanceNote: string;
  tier: BrokerTierInfo;
  stats: Record<BrokerWalletPeriod, BrokerWalletPeriodStats>;
}

export type BrokerHistoryCategory = "commissions" | "payments";

export type BrokerHistoryFilter = "all" | BrokerHistoryCategory;

export type BrokerHistoryTransactionType = "bonus" | "commission" | "payment";

export interface BrokerWalletHistoryTransaction {
  id: string;
  type: BrokerHistoryTransactionType;
  category: BrokerHistoryCategory;
  title: string;
  detail?: string; // e.g. "Gold tier upgrade", "Own stay" — shown on the secondary line
  date: string; // ISO datetime string
  amount: number; // positive = credit, negative = debit
  status: CommissionStatus; // raw backend value, passed through as-is (including null)
}

export interface BrokerWithdrawalRequest {
  amount: number;
  currency: string;
  bankName: string;
  maskedAccountNumber: string; // e.g. "••4821"
  referenceNumber: string;
  requestedAt: string; // ISO datetime
  estimatedArrival: string; // ISO date
}
