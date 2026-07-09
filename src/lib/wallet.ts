import type { WalletTransaction } from "@/src/types/wallet";

export interface WalletTransactionGroup<T extends { date: string } = WalletTransaction> {
  label: string;
  transactions: T[];
}

// Buckets transactions by calendar month, labeling the current and previous
// month relatively and falling back to "Month Year" for anything older.
// Assumes `transactions` is already sorted newest-first. Generic so it can
// group any transaction-like shape (renter wallet, broker commissions, ...).
export function groupTransactionsByMonth<T extends { date: string }>(
  transactions: T[]
): WalletTransactionGroup<T>[] {
  const now = new Date();
  const thisMonthKey = `${now.getFullYear()}-${now.getMonth()}`;
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthKey = `${lastMonth.getFullYear()}-${lastMonth.getMonth()}`;

  const groups = new Map<string, WalletTransactionGroup<T>>();

  for (const transaction of transactions) {
    const date = new Date(transaction.date);
    const key = `${date.getFullYear()}-${date.getMonth()}`;

    if (!groups.has(key)) {
      const label =
        key === thisMonthKey
          ? "This Month"
          : key === lastMonthKey
          ? "Last Month"
          : date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
      groups.set(key, { label, transactions: [] });
    }

    groups.get(key)!.transactions.push(transaction);
  }

  return Array.from(groups.values());
}
