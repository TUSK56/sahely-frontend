import {
  createTopUp,
  getMyWallet,
  getMyWalletTransactions,
} from "@/src/lib/api/wallet";
import { piastresToEgp } from "@/src/lib/utils";
import type { ApiWalletTransaction } from "@/src/types/walletApi";
import type {
  AddCreditPayload,
  TransactionCategory,
  TransactionType,
  WalletHistoryFilter,
  WalletSummary,
  WalletTransaction,
} from "@/src/types/wallet";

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
    pendingBalance: piastresToEgp(wallet.pendingBalance),
    currency: wallet.currency,
    addedThisSeason: UNSUPPORTED_ADDED_THIS_SEASON,
    openViolations: UNSUPPORTED_OPEN_VIOLATIONS,
    held: piastresToEgp(wallet.held_piastres),
    spendable: piastresToEgp(wallet.spendable_piastres),
    withdrawable: piastresToEgp(wallet.withdrawable_piastres),
  };
  return summary;
}

export async function getRecentTransactions(limit = 3): Promise<WalletTransaction[]> {
  const page = await getMyWalletTransactions({ page: 1, limit });
  return page.items.map(mapApiTransaction);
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

// Confirmed live: POST /payments/top-up creates a Paymob-hosted funding intent —
// it does NOT credit the wallet directly. The wallet balance is only ever updated
// server-side via Paymob's webhook after the user completes payment on
// checkout_url. There is no frontend confirmation/polling step required.
// Backend enforces all real limits (min/max/24h cap/rate limit) — client-side
// checks here (see AddCreditModal) are UX hints only, never the source of truth.
export async function initiateTopUp(payload: AddCreditPayload): Promise<{ checkoutUrl: string }> {
  if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
    throw new Error("Enter a valid amount greater than zero.");
  }

  // EGP → piastres: amount_piastres must be an integer, so round rather than
  // risk a fractional piastre from a decimal EGP input.
  const amount_piastres = Math.round(payload.amount * 100);

  const intent = await createTopUp({ amount_piastres });
  // Defensive: handle both the documented unwrapped shape and a { data: ... }
  // wrapped shape (every other wallet endpoint on this backend IS wrapped,
  // so a future/inconsistent deployment of this endpoint could be too).
  const checkoutUrl =
    intent.checkout_url ??
    (intent as unknown as { data?: { checkout_url?: string } }).data?.checkout_url ??
    "";
  return { checkoutUrl };
}