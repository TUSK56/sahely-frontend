import { getMyWallet, getMyWalletTransactions } from "@/src/lib/api/wallet";
import type { ApiWalletTransaction } from "@/src/types/walletApi";
import type {
  BrokerCommissionTransaction,
  BrokerHistoryCategory,
  BrokerHistoryFilter,
  BrokerHistoryTransactionType,
  BrokerWalletHistoryTransaction,
  BrokerWalletSummary,
  BrokerWithdrawalRequest,
} from "@/src/types/broker";

// TODO(backend): the transactions endpoint has no per-item currency field, and the
// previous mock also hardcoded "EGP" per transaction (only the wallet-level summary
// really carries a currency). Kept as-is to avoid an extra /wallets/me request just to
// read a currency that has always been a fixed literal here.
const TRANSACTION_CURRENCY = "EGP";

// TODO(backend): GET /wallets/me has no `isAccountVerified`, `clearanceNote`, `tier` or
// per-period `stats` fields. None of these exist in the given contract — kept as the
// pre-existing mock values until a broker-specific endpoint (or extra fields on
// /wallets/me) exposes them.
const UNSUPPORTED_IS_ACCOUNT_VERIFIED = false;
const UNSUPPORTED_CLEARANCE_NOTE =
  "Commissions clear 48h after guest check-in Pending balance: ";
const UNSUPPORTED_TIER = {
  name: "Gold",
  ratePercent: 4,
  avgCommission: 1500,
  currency: "EGP",
  nextTierEta: "45 to Elite",
  progressPercent: 45,
  progressCaption: "45 properties to Elite (5%)",
};
const UNSUPPORTED_STATS = {
  thisMonth: { earned: 18200, pending: 5400, bookings: 14 },
  lastMonth: { earned: 24500, pending: 0, bookings: 19 },
};

function mapHistoryTypeAndCategory(tx: ApiWalletTransaction): {
  type: BrokerHistoryTransactionType;
  category: BrokerHistoryCategory;
} {
  const category = tx.category?.toLowerCase() ?? "";
  const referenceType = tx.referenceType?.toLowerCase() ?? "";

  if (category.includes("bonus") || referenceType.includes("bonus")) {
    return { type: "bonus", category: "commissions" };
  }
  if (category.includes("commission") || referenceType.includes("commission")) {
    return { type: "commission", category: "commissions" };
  }
  return { type: "payment", category: "payments" };
}

// Replace with GET /api/broker/wallet/summary when the endpoint is available
export async function getBrokerWalletSummary(): Promise<BrokerWalletSummary> {
  const wallet = await getMyWallet();
  const summary: BrokerWalletSummary = {
    availableBalance: wallet.balance,
    pendingBalance: wallet.pendingBalance,
    currency: wallet.currency,
    isAccountVerified: UNSUPPORTED_IS_ACCOUNT_VERIFIED,
    clearanceNote: UNSUPPORTED_CLEARANCE_NOTE,
    tier: UNSUPPORTED_TIER,
    stats: UNSUPPORTED_STATS,
  };
  console.log("[wallet-debug][brokerWalletService] getBrokerWalletSummary ->", summary);
  return summary;
}

export async function getRecentCommissions(
  limit = 5
): Promise<BrokerCommissionTransaction[]> {
  const page = await getMyWalletTransactions({ page: 1, limit });
  console.log("[wallet-debug][brokerWalletService] getRecentCommissions raw items ->", page.items);
  return page.items.map((tx) => ({
    id: tx.id,
    // TODO(backend): no property/booking name field exists on a wallet transaction —
    // using the ledger's generic `description` text as the closest available label.
    propertyName: tx.description,
    date: tx.createdAt,
    amount: Math.abs(tx.amount),
    currency: TRANSACTION_CURRENCY,
    // Passed through exactly as returned by the backend, including null — do not
    // coerce this into a fabricated "paid"/"pending" label.
    status: tx.status,
  }));
}

// TODO(backend): no server-side category filter or "fetch all" option in the given
// contract — fetching a single larger page (limit=50) and filtering client-side, same
// as the previous mock behavior.
export async function getBrokerWalletHistory(
  filter: BrokerHistoryFilter = "all"
): Promise<BrokerWalletHistoryTransaction[]> {
  const page = await getMyWalletTransactions({ page: 1, limit: 50 });
  const all: BrokerWalletHistoryTransaction[] = page.items.map((tx) => {
    const { type, category } = mapHistoryTypeAndCategory(tx);
    return {
      id: tx.id,
      type,
      category,
      title: tx.description,
      date: tx.createdAt,
      amount: tx.type === "debit" ? -Math.abs(tx.amount) : Math.abs(tx.amount),
      // Passed through exactly as returned by the backend, including null — do not
      // coerce this into a fabricated "paid"/"pending" label.
      status: tx.status,
    };
  });
  return filter === "all" ? all : all.filter((t) => t.category === filter);
}

// TODO(backend): no GET endpoint for reading back a withdrawal (latest or by id) exists
// in the given contract (only GET /wallets/me, GET /wallets/me/transactions and
// POST /wallets/me/withdrawals were provided). There is also no amount-input control on
// the broker "Withdraw to Bank" button today, so there is nothing to submit even if a
// create-withdrawal call were wired up here. Left fully mocked/unchanged — see the
// audit report for what's needed to connect this flow for real.
const mockWithdrawalRequest: BrokerWithdrawalRequest = {
  amount: 20000,
  currency: "EGP",
  bankName: "CIB",
  maskedAccountNumber: "••4821",
  referenceNumber: "PO-4471-2026",
  requestedAt: "2026-06-18T09:41:00",
  estimatedArrival: "2026-06-20",
};

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getLatestWithdrawalRequest(): Promise<BrokerWithdrawalRequest> {
  await delay(400);
  return { ...mockWithdrawalRequest };
}
