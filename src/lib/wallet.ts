import type { WalletTransaction } from "@/src/types/wallet";

export interface WalletTransactionGroup {
  label: string;
  transactions: WalletTransaction[];
}

// Buckets transactions by calendar month, labeling the current and previous
// month relatively and falling back to "Month Year" for anything older.
// Assumes `transactions` is already sorted newest-first.
export function groupTransactionsByMonth(
  transactions: WalletTransaction[]
): WalletTransactionGroup[] {
  const now = new Date();
  const thisMonthKey = `${now.getFullYear()}-${now.getMonth()}`;
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthKey = `${lastMonth.getFullYear()}-${lastMonth.getMonth()}`;

  const groups = new Map<string, WalletTransactionGroup>();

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
