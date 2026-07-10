import type {
  BrokerCommissionTransaction,
  BrokerHistoryFilter,
  BrokerWalletHistoryTransaction,
  BrokerWalletSummary,
  BrokerWithdrawalRequest,
} from "@/src/types/broker";

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

// In-memory mock store — replace this module with real fetches once the
// broker wallet endpoints below exist. Callers only depend on the exported
// function signatures, so swapping the implementation is a local change.
const mockSummary: BrokerWalletSummary = {
  availableBalance: 12840,
  pendingBalance: 5400,
  currency: "EGP",
  isAccountVerified: false,
  clearanceNote: "Commissions clear 48h after guest check-in Pending balance: ",
  tier: {
    name: "Gold",
    ratePercent: 4,
    avgCommission: 1500,
    currency: "EGP",
    nextTierEta: "45 to Elite",
    progressPercent: 45,
    progressCaption: "45 properties to Elite (5%)",
  },
  stats: {
    thisMonth: { earned: 18200, pending: 5400, bookings: 14 },
    lastMonth: { earned: 24500, pending: 0, bookings: 19 },
  },
};

const mockCommissions: BrokerCommissionTransaction[] = [
  {
    id: "c1",
    propertyName: "Palm Chalet",
    date: daysAgo(1),
    amount: 1820,
    currency: "EGP",
    status: "paid",
  },
  {
    id: "c2",
    propertyName: "Dune House",
    date: daysAgo(4),
    amount: 960,
    currency: "EGP",
    status: "pending",
  },
];

const mockWithdrawalRequest: BrokerWithdrawalRequest = {
  amount: 20000,
  currency: "EGP",
  bankName: "CIB",
  maskedAccountNumber: "••4821",
  referenceNumber: "PO-4471-2026",
  requestedAt: "2026-06-18T09:41:00",
  estimatedArrival: "2026-06-20",
};

const mockHistoryTransactions: BrokerWalletHistoryTransaction[] = [
  {
    id: "h1",
    type: "bonus",
    category: "commissions",
    title: "Retroactive bonus",
    detail: "Gold tier upgrade",
    date: daysAgo(1),
    amount: 2400,
  },
  {
    id: "h2",
    type: "commission",
    category: "commissions",
    title: "Commission · Palm Chalet",
    date: daysAgo(2),
    amount: 1820,
    status: "paid",
  },
  {
    id: "h3",
    type: "commission",
    category: "commissions",
    title: "Commission · Dune House",
    date: daysAgo(5),
    amount: 960,
    status: "pending",
  },
  {
    id: "h4",
    type: "commission",
    category: "commissions",
    title: "Commission · Marina Loft",
    date: daysAgo(33),
    amount: 1450,
    status: "paid",
  },
  {
    id: "h5",
    type: "payment",
    category: "payments",
    title: "Booking payment",
    detail: "Own stay",
    date: daysAgo(38),
    amount: -9800,
  },
];

function sortedByDateDesc(
  transactions: BrokerWalletHistoryTransaction[]
): BrokerWalletHistoryTransaction[] {
  return [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

// Replace with GET /api/broker/wallet/summary when the endpoint is available
export async function getBrokerWalletSummary(): Promise<BrokerWalletSummary> {
  await delay(400);
  return { ...mockSummary };
}

// Replace with GET /api/broker/wallet/commissions/recent?limit= when the endpoint is available
export async function getRecentCommissions(
  limit = 5
): Promise<BrokerCommissionTransaction[]> {
  await delay(400);
  return mockCommissions.slice(0, limit);
}

// Replace with GET /api/broker/wallet/history?category= when the endpoint is available
export async function getBrokerWalletHistory(
  filter: BrokerHistoryFilter = "all"
): Promise<BrokerWalletHistoryTransaction[]> {
  await delay(400);
  const sorted = sortedByDateDesc(mockHistoryTransactions);
  return filter === "all" ? sorted : sorted.filter((t) => t.category === filter);
}

// Replace with GET /api/broker/wallet/withdrawals/latest when the endpoint is available
export async function getLatestWithdrawalRequest(): Promise<BrokerWithdrawalRequest> {
  await delay(400);
  return { ...mockWithdrawalRequest };
}
