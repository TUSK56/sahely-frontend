"use client";

import { Plus } from "lucide-react";
import Button from "@/src/components/ui/Button";
import { formatCurrency } from "@/src/lib/utils";

interface WalletBalanceCardProps {
  balance: number;
  pendingBalance: number;
  held: number;
  spendable: number;
  withdrawable: number;
  currency: string;
  onAddCredit: () => void;
}

export default function WalletBalanceCard({
  balance,
  pendingBalance,
  held,
  spendable,
  withdrawable,
  currency,
  onAddCredit,
}: WalletBalanceCardProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="bg-[#1B2A41] rounded-2xl p-6">
        <p className="text-white/50 text-[10px] font-bold uppercase tracking-[0.2em] mb-2">
          Sahely Credit Balance
        </p>
        <p className="text-[#C5A572] text-4xl font-bold tracking-tight mb-2">
          {formatCurrency(balance, currency)}
        </p>
        <p className="text-white/40 text-xs">
          Use credit toward bookings & services
        </p>
        {pendingBalance > 0 && (
          <p className="text-white/40 text-xs mt-1">
            {formatCurrency(pendingBalance, currency)} still pending
          </p>
        )}

        {/* Breakdown: total balance can include amounts on hold (e.g. security
            deposits) that aren't actually free to spend — these three numbers
            clarify what's really available, per the confirmed backend contract. */}
        <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/10">
          <div>
            <p className="text-white/40 text-[9px] font-bold uppercase tracking-wider mb-1">
              On Hold
            </p>
            <p className="text-white text-sm font-semibold">
              {formatCurrency(held, currency)}
            </p>
          </div>
          <div>
            <p className="text-white/40 text-[9px] font-bold uppercase tracking-wider mb-1">
              Spendable
            </p>
            <p className="text-white text-sm font-semibold">
              {formatCurrency(spendable, currency)}
            </p>
          </div>
          <div>
            <p className="text-white/40 text-[9px] font-bold uppercase tracking-wider mb-1">
              Withdrawable
            </p>
            <p className="text-white text-sm font-semibold">
              {formatCurrency(withdrawable, currency)}
            </p>
          </div>
        </div>
      </div>

      <Button
        variant="primary"
        onClick={onAddCredit}
        icon={<Plus className="w-4 h-4" />}
        className="w-full"
      >
        Add Credit
      </Button>
    </div>
  );
}