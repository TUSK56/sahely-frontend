  export type TransactionType = "booking" | "credit" | "fine" | "refund";

  export type TransactionCategory = "payments" | "credit" | "violations";

  export type WalletHistoryFilter = "all" | TransactionCategory;

  export interface WalletTransaction {
    id: string;
    type: TransactionType;
    category: TransactionCategory;
    title: string; // e.g. "Booking payment", "Credit added"
    detail?: string; // e.g. property name, payment method — shown as secondary line
    date: string; // ISO datetime string
    amount: number; // positive = credit to balance, negative = debit
    isViolation?: boolean;
  }

  export interface WalletSummary {
    balance: number;
    pendingBalance: number;
    currency: string;
    addedThisSeason: number;
    openViolations: number;
    held: number;
    spendable: number;
    withdrawable: number;
  }

  export interface AddCreditPayload {
    amount: number;
  }

  export interface AddCreditResult {
    summary: WalletSummary;
    transaction: WalletTransaction;
  }