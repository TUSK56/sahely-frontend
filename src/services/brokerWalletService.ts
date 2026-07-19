import { getMyWallet, getMyWalletTransactions } from "@/src/lib/api/wallet";
import { getBrokerCommissions, getBrokerTier } from "@/src/lib/api/broker";
import { piastresToEgp } from "@/src/lib/utils";
import type { ApiWalletTransaction } from "@/src/types/walletApi";
import type { BrokerCommissionTransaction, BrokerHistoryCategory, BrokerHistoryFilter, BrokerHistoryTransactionType, BrokerWalletHistoryTransaction, BrokerWalletSummary, BrokerWithdrawalRequest } from "@/src/types/broker";

function mapHistoryTypeAndCategory(tx: ApiWalletTransaction): { type: BrokerHistoryTransactionType; category: BrokerHistoryCategory } {
  const category = tx.category?.toLowerCase() ?? "";
  const referenceType = tx.referenceType?.toLowerCase() ?? "";
  if (category.includes("bonus") || referenceType.includes("bonus")) return { type: "bonus", category: "commissions" };
  if (category.includes("commission") || referenceType.includes("commission")) return { type: "commission", category: "commissions" };
  return { type: "payment", category: "payments" };
}

export async function getBrokerWalletSummary(): Promise<BrokerWalletSummary> {
  const [wallet, tier, commissions] = await Promise.all([getMyWallet(), getBrokerTier(), getBrokerCommissions()]);
  const now = new Date();
  const forMonth = (offset: number) => commissions.filter((item) => { const date = new Date(item.date); const target = new Date(now.getFullYear(), now.getMonth() + offset, 1); return date.getFullYear() === target.getFullYear() && date.getMonth() === target.getMonth(); });
  const stats = (offset: number) => { const items = forMonth(offset); return { earned: items.reduce((sum, item) => sum + item.amount, 0), pending: items.filter((item) => item.status?.toLowerCase() === "pending").reduce((sum, item) => sum + item.amount, 0), bookings: items.length }; };
  // `wallet.balance`/`wallet.pendingBalance` come from GET /wallets/me (piastres,
  // confirmed live) — `stats` below is derived from /broker/commissions, a separate
  // endpoint with no confirmed unit, so it is intentionally left unconverted.
  return { availableBalance: piastresToEgp(wallet.balance), pendingBalance: piastresToEgp(wallet.pendingBalance), currency: wallet.currency, isAccountVerified: false, clearanceNote: "Withdrawals are temporarily unavailable while bank-account encryption is being finalized.", tier, stats: { thisMonth: stats(0), lastMonth: stats(-1) } };
}

export async function getRecentCommissions(limit = 5): Promise<BrokerCommissionTransaction[]> {
  return (await getBrokerCommissions()).slice(0, limit).map((item) => ({ id: item.id, propertyName: item.propertyName, date: item.date, amount: item.amount, currency: item.currency, status: item.status }));
}

export async function getBrokerWalletHistory(filter: BrokerHistoryFilter = "all"): Promise<BrokerWalletHistoryTransaction[]> {
  const page = await getMyWalletTransactions({ page: 1, limit: 50 });
  const all = page.items.map((tx) => { const { type, category } = mapHistoryTypeAndCategory(tx); const signedPiastres = tx.type === "debit" ? -Math.abs(tx.amount) : Math.abs(tx.amount); return { id: tx.id, type, category, title: tx.description, date: tx.createdAt, amount: piastresToEgp(signedPiastres), status: tx.status }; });
  return filter === "all" ? all : all.filter((item) => item.category === filter);
}

export async function getLatestWithdrawalRequest(): Promise<BrokerWithdrawalRequest> { throw new Error("Withdrawal receipts are unavailable until the secure withdrawal flow is enabled."); }
