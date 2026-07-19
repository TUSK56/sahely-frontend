import {
  getMyWallet,
  getMyWalletTransactions,
} from "@/src/lib/api/wallet";
import { piastresToEgp } from "@/src/lib/utils";
import type { ApiWalletTransaction } from "@/src/types/walletApi";
import type {
  AddCreditPayload,
  AddCreditResult,
  TransactionCategory,
  TransactionType,
  WalletHistoryFilter,
  WalletSummary,
  WalletTransaction,
} from "@/src/types/wallet";

const MAX_CREDIT_AMOUNT = 100_000;

// TODO(backend): GET /wallets/me does not return `addedThisSeason` or `openViolations`.
// These two stats have no field in the wallet contract yet, so they stay as the
// pre-existing placeholder values until the backend exposes them (season totals /
// violation counts likely live on a different endpoint entirely).
const UNSUPPORTED_ADDED_THIS_SEASON = 1200;
const UNSUPPORTED_OPEN_VIOLATIONS = 1;

// TODO(backend): the transactions list has no per-role semantic category beyond the
// single confirmed sample value ("category": "withdrawal", "type": "debit"). Renters
// don't withdraw, so their real category/referenceType values are unconfirmed. This is
// a best-effort heuristic to keep the existing booking/credit/fine/refund taxonomy (and
// the Payments/Credit/Violations filter tabs) working without crashing on unknown
// values — it should be revisited once the backend's full category vocabulary is known.
function mapTypeAndCategory(tx: ApiWalletTransaction): {
  type: TransactionType;
  category: TransactionCategory;
  isViolation: boolean;
} {
  const category = tx.category?.toLowerCase() ?? "";
  const referenceType = tx.referenceType?.toLowerCase() ?? "";

  if (category.includes("violation") || category.includes("fine") || referenceType.includes("fine")) {
    return { type: "fine", category: "violations", isViolation: true };
  }
  if (category.includes("refund") || referenceType.includes("refund")) {
    return { type: "refund", category: "payments", isViolation: false };
  }
  if (tx.type === "credit") {
    return { type: "credit", category: "credit", isViolation: false };
  }
  return { type: "booking", category: "payments", isViolation: false };
}

function mapApiTransaction(tx: ApiWalletTransaction): WalletTransaction {
  const { type, category, isViolation } = mapTypeAndCategory(tx);
  const signedPiastres = tx.type === "debit" ? -Math.abs(tx.amount) : Math.abs(tx.amount);
  return {
    id: tx.id,
    type,
    category,
    title: tx.description,
    date: tx.createdAt,
    amount: piastresToEgp(signedPiastres),
    isViolation,
  };
}

export async function getWalletSummary(): Promise<WalletSummary> {
  const wallet = await getMyWallet();
  const summary: WalletSummary = {
    balance: piastresToEgp(wallet.balance),
    currency: wallet.currency,
    addedThisSeason: UNSUPPORTED_ADDED_THIS_SEASON,
    openViolations: UNSUPPORTED_OPEN_VIOLATIONS,
  };
  console.log("[wallet-debug][walletService] getWalletSummary ->", summary);
  return summary;
}

export async function getRecentTransactions(limit = 3): Promise<WalletTransaction[]> {
  const page = await getMyWalletTransactions({ page: 1, limit });
  const mapped = page.items.map(mapApiTransaction);
  console.log("[wallet-debug][walletService] getRecentTransactions ->", {
    rawCount: page.items.length,
    mappedCount: mapped.length,
    mapped,
  });
  return mapped;
}

// TODO(backend): there is no server-side category filter or "fetch all" option in the
// given contract — fetching a single larger page (limit=50) and filtering client-side,
// same as the previous mock behavior. Histories beyond 50 transactions are truncated
// until the backend adds server-side filtering/pagination controls to this screen.
export async function getWalletTransactionHistory(
  filter: WalletHistoryFilter = "all"
): Promise<WalletTransaction[]> {
  const page = await getMyWalletTransactions({ page: 1, limit: 50 });
  const all = page.items.map(mapApiTransaction);
  return filter === "all" ? all : all.filter((t) => t.category === filter);
}

// TODO(backend): no POST endpoint for adding wallet credit exists in the given contract
// (only GET /wallets/me, GET /wallets/me/transactions and POST /wallets/me/withdrawals
// were provided). This remains a client-only, non-persisted optimistic update — it is
// based on the real fetched summary so it no longer overwrites the live balance with a
// disconnected mock number, but a page refresh will NOT reflect the added credit since
// nothing is actually sent to the backend.
export async function addCredit(
  payload: AddCreditPayload,
  currentSummary: WalletSummary
): Promise<AddCreditResult> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
    throw new Error("Enter a valid amount greater than zero.");
  }
  if (payload.amount > MAX_CREDIT_AMOUNT) {
    throw new Error(
      `Amount cannot exceed ${currentSummary.currency} ${MAX_CREDIT_AMOUNT.toLocaleString()} per transaction.`
    );
  }

  const summary: WalletSummary = {
    ...currentSummary,
    balance: currentSummary.balance + payload.amount,
    addedThisSeason: currentSummary.addedThisSeason + payload.amount,
  };

  const transaction: WalletTransaction = {
    id: `local-credit-${Date.now()}`,
    type: "credit",
    category: "credit",
    title: "Credit added",
    date: new Date().toISOString(),
    amount: payload.amount,
  };

  return { summary, transaction };
}
