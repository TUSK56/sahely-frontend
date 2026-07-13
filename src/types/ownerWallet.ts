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
}

export interface OwnerWalletSummary {
  balance: number;
  currency: string;
  pendingBalance: number;
}

export interface OwnerWithdrawalResult {
  id: string;
  amount: number;
  status: string;
  bankName: string;
  createdAt: string;
  processedAt: string | null;
}
