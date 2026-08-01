import {
  createWithdrawal,
  getMyWallet,
  getMyWalletTransactions,
  getWalletDashboard,
} from "@/src/lib/api/wallet";
import { piastresToEgp } from "@/src/lib/utils";
import type { ApiWalletTransaction } from "@/src/types/walletApi";
import type {
  OwnerWalletDashboard,
  OwnerWalletSummary,
  OwnerWalletTransaction,
  OwnerWithdrawalResult,
} from "@/src/types/ownerWallet";

function mapTransaction(tx: ApiWalletTransaction): OwnerWalletTransaction {
  const signedPiastres = tx.type === "debit" ? -Math.abs(tx.amount) : Math.abs(tx.amount);
  return {
    id: tx.id,
    property: tx.description,
    date: tx.createdAt,
    amount: piastresToEgp(signedPiastres),
    // Passed through exactly as returned by the backend, including null — do not
    // coerce this into a fabricated "Paid"/"Pending" label.
    status: tx.status,
    referenceType: tx.referenceType,
    referenceId: tx.referenceId,
  };
}

export async function getOwnerWalletSummary(): Promise<OwnerWalletSummary> {
  const wallet = await getMyWallet();
  const summary: OwnerWalletSummary = {
    balance: piastresToEgp(wallet.balance),
    currency: wallet.currency,
    pendingBalance: piastresToEgp(wallet.pendingBalance),
    held: piastresToEgp(wallet.held_piastres),
    spendable: piastresToEgp(wallet.spendable_piastres),
    withdrawable: piastresToEgp(wallet.withdrawable_piastres),
  };
  return summary;
}

export async function getOwnerWalletDashboard(): Promise<OwnerWalletDashboard> {
  const dashboard = await getWalletDashboard();
  const mapped: OwnerWalletDashboard = {
    thisMonthEgp: dashboard.thisMonthEgp,
    last6MonthsEgp: dashboard.last6MonthsEgp,
    thisYearEgp: dashboard.thisYearEgp,
    upcomingEgp: dashboard.upcomingEgp,
    paidEgp: dashboard.paidEgp,
    pendingEgp: dashboard.pendingEgp,
  };
  console.log("[wallet-debug][ownerWalletService] getOwnerWalletDashboard ->", mapped);
  return mapped;
}

export async function getOwnerWalletTransactions(limit = 5): Promise<OwnerWalletTransaction[]> {
  const page = await getMyWalletTransactions({ page: 1, limit });
  const mapped = page.items.map(mapTransaction);
  console.log("[wallet-debug][ownerWalletService] getOwnerWalletTransactions ->", {
    rawCount: page.items.length,
    mappedCount: mapped.length,
    mapped,
  });
  return mapped;
}

export type OwnerRevenuePeriod = "thisMonth" | "last6Months" | "thisYear";

function ownerRevenuePeriodStart(period: OwnerRevenuePeriod, now: Date): Date {
  switch (period) {
    case "thisMonth":
      return new Date(now.getFullYear(), now.getMonth(), 1);
    case "last6Months":
      // Exactly 6 calendar months back from today, inclusive — JS Date rolls the
      // year back automatically when the month index goes negative.
      return new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
    case "thisYear":
      return new Date(now.getFullYear(), 0, 1);
  }
}

// There's no dedicated revenue-by-period endpoint (confirmed: GET
// /wallets/me/transactions takes no query params beyond page/limit — no date-range
// filter to hand this off to), so this walks the wallet ledger page by page and
// sums credits dated on/after the period's start, stopping as soon as it reaches
// an older entry (the ledger is newest-first). Capped at 10 pages as a safety
// backstop in case that newest-first assumption doesn't hold on some account and
// the loop would otherwise walk the whole ledger.
export async function getOwnerRevenueForPeriod(period: OwnerRevenuePeriod): Promise<number> {
  const periodStart = ownerRevenuePeriodStart(period, new Date());
  const limit = 50;
  const maxPages = 10;

  let sum = 0;

  for (let page = 1; page <= maxPages; page++) {
    const result = await getMyWalletTransactions({ page, limit });

    let reachedOlder = false;
    for (const tx of result.items) {
      if (new Date(tx.createdAt) < periodStart) {
        reachedOlder = true;
        break;
      }
      if (tx.type === "credit") {
        sum += tx.amount;
      }
    }

    if (reachedOlder || result.items.length < limit || page * limit >= result.total) {
      break;
    }
  }

  return piastresToEgp(sum);
}

// Kept for the Owner Dashboard's monthly-revenue stat, which always wants the
// current month regardless of any period selector — a thin wrapper over the
// generalized function above, not a second implementation.
export async function getOwnerMonthlyRevenue(): Promise<number> {
  return getOwnerRevenueForPeriod("thisMonth");
}

// TODO(backend/product): `account_number_encrypted` implies the frontend must send an
// already-encrypted account number, but there is no client-side encryption step or a
// real full-account-number entry form anywhere in the app — the bank picker only stores
// a masked mock string (e.g. "EG**4821"). That masked string is passed through below
// until a real encryption mechanism / bank-account capture flow exists.
export async function requestOwnerWithdrawal(
  amount: number,
  bankName: string,
  accountNumberEncrypted: string
): Promise<OwnerWithdrawalResult> {
  const withdrawal = await createWithdrawal({
    amount: amount.toFixed(2),
    bank_name: bankName,
    account_number_encrypted: accountNumberEncrypted,
  });
  return {
    id: withdrawal.id,
    // Prefer an explicit `_egp` field if the backend sends one (confirmed to exist
    // on at least one other endpoint, `total_charged_egp` on booking creation) —
    // otherwise fall back to converting `amount` as piastres, same as `balance`.
    amount: withdrawal.amount_egp ?? piastresToEgp(withdrawal.amount),
    status: withdrawal.status,
    bankName: withdrawal.bankName,
    createdAt: withdrawal.createdAt,
    processedAt: withdrawal.processedAt,
  };
}
