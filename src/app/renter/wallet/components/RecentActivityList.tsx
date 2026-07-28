import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatCurrency, formatShortDate } from "@/src/lib/utils";
import { TRANSACTION_ICON, TRANSACTION_ICON_BG } from "../constants/transactionMeta";
import type { WalletTransaction } from "@/src/types/wallet";

import { useCurrency } from "@/src/features/context/CurrencyContext";

function TransactionRow({ transaction }: { transaction: WalletTransaction }) {
  const { formatPrice } = useCurrency();
  const Icon = TRANSACTION_ICON[transaction.type];
  const isCredit = transaction.amount > 0;
  const amountColor = transaction.isViolation
    ? "text-[#C5A572]"
    : isCredit
    ? "text-[#16A34A]"
    : "text-[#DC2626]";

  return (
    <div className="flex items-center justify-between py-3.5 border-b border-gray-50 last:border-0">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${TRANSACTION_ICON_BG[transaction.type]}`}
        >
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#1A1A1A] truncate">
            {transaction.title}
            {transaction.detail ? ` • ${transaction.detail}` : ""}
          </p>
          <p className="text-xs text-[#9CA3AF]">
            {formatShortDate(new Date(transaction.date))}
            {transaction.isViolation && <span className="text-[#C5A572]"> • Violation</span>}
          </p>
        </div>
      </div>
      <span className={`text-sm font-bold shrink-0 ${amountColor}`}>
        {isCredit ? "+" : "-"} {formatPrice(Math.abs(transaction.amount))}
      </span>
    </div>
  );
}

interface RecentActivityListProps {
  transactions: WalletTransaction[];
}

export default function RecentActivityList({ transactions }: RecentActivityListProps) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] p-5">
      <h2 className="text-[#1A1A1A] font-bold text-base mb-1">Recent Activity</h2>

      {transactions.length === 0 ? (
        <p className="text-[#5E6470] text-sm py-8 text-center">No activity yet.</p>
      ) : (
        <div className="flex flex-col">
          {transactions.map((transaction) => (
            <TransactionRow key={transaction.id} transaction={transaction} />
          ))}
        </div>
      )}

      <div className="flex justify-center pt-4">
        <Link
          href="/renter/wallet/walletHistory"
          className="flex items-center gap-1 text-sm font-semibold text-[#C5A572] hover:underline transition-opacity"
        >
          View Full History
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
