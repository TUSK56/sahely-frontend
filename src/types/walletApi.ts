// Raw shapes for the real backend wallet endpoints (shared by renter, broker and owner).
// Keep this file limited to exactly what the backend returns — do not add fields that
// aren't part of the documented contract for:
//   GET  /wallets/me
//   GET  /wallets/me/dashboard
//   GET  /wallets/me/transactions?page=&limit=
//   POST /wallets/me/withdrawals

export interface ApiWallet {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  userId: string;
  balance: number;
  pendingBalance: number;
  currency: string;
  isActive: boolean;
  version: number;
  // Confirmed live: computed server-side (wallets.service.ts) — held = active
  // holds (e.g. security deposits); spendable = balance - held; withdrawable =
  // MIN(matured non-promo lots, spendable). All in piastres like `balance`.
  held_piastres: number;
  spendable_piastres: number;
  withdrawable_piastres: number;
}
export interface GetMyWalletResponse {
  success: boolean;
  data: ApiWallet;
}

// The `*Egp` fields are decimal strings (e.g. "173000.00") meant for direct display —
// the plain numeric fields (piastres) are kept here for completeness but the UI must
// use the `*Egp` sibling as-is, never recompute it from the numeric one.
export interface ApiWalletDashboard {
  thisMonth: number;
  thisMonthEgp: string;
  last6Months: number;
  last6MonthsEgp: string;
  thisYear: number;
  thisYearEgp: string;
  upcoming: number;
  upcomingEgp: string;
  paid: number;
  paidEgp: string;
  pending: number;
  pendingEgp: string;
}

export interface GetWalletDashboardResponse {
  success: boolean;
  data: ApiWalletDashboard;
}

export type ApiWalletTransactionType = "debit" | "credit";

export interface ApiWalletTransaction {
  id: string;
  createdAt: string;
  walletId: string;
  type: ApiWalletTransactionType;
  amount: number;
  balanceAfter: number;
  referenceType: string;
  referenceId: string | null;
  description: string;
  category: string;
  status: string | null;
}

export interface GetMyWalletTransactionsResponse {
  success: boolean;
  data: {
    data: ApiWalletTransaction[];
    total: number;
    page: number;
    limit: number;
  };
}

export interface WalletTransactionsPage {
  items: ApiWalletTransaction[];
  total: number;
  page: number;
  limit: number;
}

// Confirmed request DTO for POST /wallets/me/withdrawals — exact field names, snake_case,
// `amount` as a decimal STRING (e.g. "500.00"), not a number. Do not add fields beyond
// these three; do not use camelCase aliases.
//
// TODO(backend/product): `account_number_encrypted` implies the frontend must submit an
// already-encrypted account number, but there is no client-side encryption step or a
// real full-account-number entry form anywhere in the app (the bank picker only stores
// masked mock strings like "EG**4821"). Until an encryption mechanism / real bank-account
// capture flow exists, callers pass through whatever string they have — see the service
// layer for exactly what's being sent today.
export interface CreateWithdrawalPayload {
  amount: string;
  account_number_encrypted: string;
  bank_name: string;
}

export interface ApiWithdrawal {
  id: string;
  createdAt: string;
  walletId: string;
  amount: number;
  // Not part of the confirmed contract — some booking endpoints on this backend
  // were found to return an explicit `_egp`-suffixed sibling field instead of a
  // bare (piastres) number. Optional here so a mapper can prefer it if present
  // without assuming it exists.
  amount_egp?: number;
  status: string;
  accountNumberEncrypted: string;
  bankName: string;
  rejectionReason: string | null;
  adminNote: string | null;
  processedAt: string | null;
}

export interface CreateWithdrawalResponse {
  success: boolean;
  data: ApiWithdrawal;
}
// Confirmed live: POST /payments/top-up — creates a Paymob-hosted funding
// intent for wallet top-up. The response is NOT wrapped in { success, data }
// like the other wallet endpoints; the intent fields are returned directly.
export interface CreateTopUpPayload {
  amount_piastres: number;
  save_card?: boolean;
  idempotency_key?: string;
  linked_booking_id?: string;
}

export type FundingIntentStatus = "PENDING_PAYMENT" | "SUCCEEDED" | "FAILED" | string;

export interface CreateTopUpResponse {
  funding_intent_id: string;
  status: FundingIntentStatus;
  amount_piastres: number;
  amount_egp: string;
  currency: string;
  linked_booking_id: string | null;
  client_secret: string;
  checkout_url: string;
  expires_at: string;
}
