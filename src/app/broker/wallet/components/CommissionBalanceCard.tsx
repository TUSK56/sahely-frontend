import { FaRegClock } from "react-icons/fa";
import { formatCurrency } from "@/src/lib/utils";

interface CommissionBalanceCardProps {
  availableBalance: number;
  pendingBalance: number;
  currency: string;
  clearanceNote: string;
  isAccountVerified: boolean;
  onWithdraw?: () => void;
}

export function CommissionBalanceCard({
  availableBalance,
  pendingBalance,
  currency,
  clearanceNote,
  isAccountVerified,
  onWithdraw,
}: CommissionBalanceCardProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="bg-[#1B2A41] rounded-2xl p-6 sm:p-7">
        <p className="text-[#8392BC] text-xs mb-2">Available Balance</p>
        <p className="text-[#C5A358] text-3xl sm:text-4xl font-bold tracking-tight">
          {formatCurrency(availableBalance, currency)}
        </p>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-[#FFEDD5] bg-[#FFF7ED] px-4 py-3 ">
  <FaRegClock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C5A358]" />

  <div className="flex flex-col ">
    <p className="text-xs text-[#3F3F46]">
      {clearanceNote}
    </p>

    <p className="mt-0.5 text-[11px] text-[#B8935A]">
      {formatCurrency(pendingBalance, currency)}
    </p>
  </div>
</div>

      <button
        type="button"
        onClick={onWithdraw}
        disabled={!isAccountVerified}
        className="w-full rounded-xl bg-[#C5A572B8] text-white font-semibold text-sm py-3.5
         transition-colors hover:bg-[#B8935A]  cursor-pointer"
      >
        Withdrawals coming soon
      </button>

      {!isAccountVerified && (
        <p className="text-center text-xs text-[#6B7280]">
          Bank-account encryption is being finalized
        </p>
      )}
    </div>
  );
}
