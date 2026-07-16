import { createWithdrawal, getMyWallet, getMyWalletTransactions } from "@/src/lib/api/wallet";
import type { ApiWalletTransaction } from "@/src/types/walletApi";
import type {
  OwnerWalletSummary,
  OwnerWalletTransaction,
  OwnerWithdrawalResult,
} from "@/src/types/ownerWallet";

function mapTransaction(tx: ApiWalletTransaction): OwnerWalletTransaction {
  return {
    id: tx.id,
    property: tx.description,
    date: tx.createdAt,
    amount: tx.type === "debit" ? -Math.abs(tx.amount) : Math.abs(tx.amount),
    // Passed through exactly as returned by the backend, including null — do not
    // coerce this into a fabricated "Paid"/"Pending" label.
    status: tx.status,
  };
}

export async function getOwnerWalletSummary(): Promise<OwnerWalletSummary> {
  const wallet = await getMyWallet();
  const summary: OwnerWalletSummary = {
    balance: wallet.balance,
    currency: wallet.currency,
    pendingBalance: wallet.pendingBalance,
  };
  console.log("[wallet-debug][ownerWalletService] getOwnerWalletSummary ->", summary);
  return summary;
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

// There's no dedicated monthly-revenue endpoint, so this walks the wallet ledger
// (GET /wallets/me/transactions, newest-first) page by page and sums credits dated
// in the current calendar month, stopping as soon as it reaches an older entry.
// Capped at 10 pages as a safety backstop in case that newest-first assumption
// doesn't hold on some account and the loop would otherwise walk the whole ledger.
export async function getOwnerMonthlyRevenue(): Promise<number> {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const limit = 50;
  const maxPages = 10;

  let sum = 0;

  for (let page = 1; page <= maxPages; page++) {
    const result = await getMyWalletTransactions({ page, limit });

    let reachedOlder = false;
    for (const tx of result.items) {
      if (new Date(tx.createdAt) < monthStart) {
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

  return sum;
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
    amount: withdrawal.amount,
    status: withdrawal.status,
    bankName: withdrawal.bankName,
    createdAt: withdrawal.createdAt,
    processedAt: withdrawal.processedAt,
  };
}
