import { formatShortDate } from "@/src/lib/utils";
import { getHistoryTransactionIcon } from "../constants/transactionMeta";
import type { BrokerWalletHistoryTransaction } from "@/src/types/broker";

export default function HistoryTransactionRow({
  transaction,
}: {
  transaction: BrokerWalletHistoryTransaction;
}) {
  const { Icon, bg } = getHistoryTransactionIcon(transaction);
  const isCredit = transaction.amount > 0;
  const titleColor = transaction.type === "bonus" ? "text-[#C5A358]" : "text-[#1A1A1A]";
  const secondaryLine = [
    transaction.detail,
    formatShortDate(new Date(transaction.date)),
    transaction.status === "pending" ? "Pending" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm px-4 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${bg}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className={`text-sm font-medium truncate ${titleColor}`}>{transaction.title}</p>
          <p className="text-xs text-[#45464E] truncate">{secondaryLine}</p>
        </div>
      </div>
      <span className={`text-sm font-medium shrink-0 ${isCredit ? "text-[#16A34A]" : "text-[#DC2626]"}`}>
        {isCredit ? "+" : "-"}
        {Math.abs(transaction.amount).toLocaleString()}
      </span>
    </div>
  );
}
