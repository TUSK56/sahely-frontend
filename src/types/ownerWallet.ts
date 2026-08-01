export interface OwnerWalletTransaction {
  id: string;
  // TODO(backend): a wallet transaction has no property/booking name field — mapped
  // from the ledger's generic `description` text.
  property: string;
  date: string; // ISO datetime string
  amount: number; // positive = credit, negative = debit
  // Raw backend value, passed through as-is (including null) — never coerced into a
  // fabricated "Paid"/"Pending" label.
  status: string | null;
  // What ledger entity this transaction is for (e.g. "booking", "withdrawal") and
  // that entity's id — the only link from a transaction to a real booking record.
  // Passed through verbatim; a transaction whose referenceType isn't a booking (or
  // whose referenceId is null) simply has no bookable detail to drill into.
  referenceType: string;
  referenceId: string | null;
}

export interface OwnerWalletSummary {
  balance: number;
  currency: string;
  pendingBalance: number;
  held: number;
  spendable: number;
  withdrawable: number;
}

// Straight passthrough of GET /wallets/me/dashboard's `*Egp` fields — these are
// decimal strings meant for direct display and must never be parsed/recomputed
// on the frontend.
export interface OwnerWalletDashboard {
  thisMonthEgp: string;
  last6MonthsEgp: string;
  thisYearEgp: string;
  upcomingEgp: string;
  paidEgp: string;
  pendingEgp: string;
}

export interface OwnerWithdrawalResult {
  id: string;
  amount: number;
  status: string;
  bankName: string;
  createdAt: string;
  processedAt: string | null;
}
