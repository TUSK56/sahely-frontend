import type {
  AddCreditPayload,
  AddCreditResult,
  WalletHistoryFilter,
  WalletSummary,
  WalletTransaction,
} from "@/src/types/wallet";

const MAX_CREDIT_AMOUNT = 100_000;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

// In-memory mock store — replace this module with real fetches once the
// wallet endpoints below exist. Callers only depend on the exported
// function signatures, so swapping the implementation is a local change.
let mockSummary: WalletSummary = {
  balance: 250,
  currency: "EGP",
  addedThisSeason: 1200,
  openViolations: 1,
};

let mockTransactions: WalletTransaction[] = [
  {
    id: "t1",
    type: "booking",
    category: "payments",
    title: "Booking payment",
    detail: "Azure Villa",
    date: daysAgo(1),
    amount: -21090,
  },
  {
    id: "t2",
    type: "credit",
    category: "credit",
    title: "Credit added",
    detail: "Visa ••42",
    date: daysAgo(4),
    amount: 500,
  },
  {
    id: "t3",
    type: "fine",
    category: "violations",
    title: "Late checkout fine",
    date: daysAgo(7),
    amount: -300,
    isViolation: true,
  },
  {
    id: "t4",
    type: "refund",
    category: "payments",
    title: "Refund - cancelled stay",
    date: daysAgo(43),
    amount: 1200,
  },
  {
    id: "t5",
    type: "booking",
    category: "payments",
    title: "Booking payment",
    detail: "Lagoon Retreat",
    date: daysAgo(53),
    amount: -18400,
  },
];

function sortedByDateDesc(transactions: WalletTransaction[]): WalletTransaction[] {
  return [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

// Replace with GET /api/wallet/summary when the endpoint is available
export async function getWalletSummary(): Promise<WalletSummary> {
  await delay(500);
  return { ...mockSummary };
}

// Replace with GET /api/wallet/transactions/recent?limit= when the endpoint is available
export async function getRecentTransactions(limit = 3): Promise<WalletTransaction[]> {
  await delay(500);
  return sortedByDateDesc(mockTransactions).slice(0, limit);
}

// Replace with GET /api/wallet/transactions?category= when the endpoint is available
export async function getWalletTransactionHistory(
  filter: WalletHistoryFilter = "all"
): Promise<WalletTransaction[]> {
  await delay(500);
  const sorted = sortedByDateDesc(mockTransactions);
  return filter === "all" ? sorted : sorted.filter((t) => t.category === filter);
}

// Replace with POST /api/wallet/credit when the endpoint is available
export async function addCredit(payload: AddCreditPayload): Promise<AddCreditResult> {
  await delay(700);

  if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
    throw new Error("Enter a valid amount greater than zero.");
  }
  if (payload.amount > MAX_CREDIT_AMOUNT) {
    throw new Error(
      `Amount cannot exceed ${mockSummary.currency} ${MAX_CREDIT_AMOUNT.toLocaleString()} per transaction.`
    );
  }

  mockSummary = {
    ...mockSummary,
    balance: mockSummary.balance + payload.amount,
    addedThisSeason: mockSummary.addedThisSeason + payload.amount,
  };

  const transaction: WalletTransaction = {
    id: `t${mockTransactions.length + 1}-${payload.amount}`,
    type: "credit",
    category: "credit",
    title: "Credit added",
    date: new Date().toISOString(),
    amount: payload.amount,
  };
  mockTransactions = [transaction, ...mockTransactions];

  return { summary: { ...mockSummary }, transaction };
}
