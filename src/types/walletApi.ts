// Raw shapes for the real backend wallet endpoints (shared by renter, broker and owner).
// Keep this file limited to exactly what the backend returns — do not add fields that
// aren't part of the documented contract for:
//   GET  /wallets/me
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
}

export interface GetMyWalletResponse {
  success: boolean;
  data: ApiWallet;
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
