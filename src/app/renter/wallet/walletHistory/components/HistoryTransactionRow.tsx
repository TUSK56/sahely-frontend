import { formatCurrency, formatShortDate } from "@/src/lib/utils";
import { TRANSACTION_ICON, TRANSACTION_ICON_BG } from "../../constants/transactionMeta";
import type { WalletTransaction } from "@/src/types/wallet";

export default function HistoryTransactionRow({
  transaction,
}: {
  transaction: WalletTransaction;
}) {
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
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-[#1A1A1A] truncate">{transaction.title}</p>
            {transaction.isViolation && (
              <span className="shrink-0 bg-[#FCEFD8] text-[#C5A572] text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                Violation
              </span>
            )}
          </div>
          <p className="text-xs text-[#9CA3AF] truncate">
            {transaction.detail ? `${transaction.detail} · ` : ""}
            {formatShortDate(new Date(transaction.date))}
          </p>
        </div>
      </div>
      <span className={`text-sm font-bold shrink-0 ${amountColor}`}>
        {isCredit ? "+" : "-"}
        {formatCurrency(Math.abs(transaction.amount))}
      </span>
    </div>
  );
}
