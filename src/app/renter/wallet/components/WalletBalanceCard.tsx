"use client";

import { Plus } from "lucide-react";
import Button from "@/src/components/ui/Button";
import { useCurrency } from "@/src/features/context/CurrencyContext";

interface WalletBalanceCardProps {
  balance: number;
  currency: string;
  onAddCredit: () => void;
}

export default function WalletBalanceCard({
  balance,
  currency,
  onAddCredit,
}: WalletBalanceCardProps) {
  const { formatPrice } = useCurrency();

  return (
    <div className="flex flex-col gap-3">
      <div className="bg-[#1B2A41] rounded-2xl p-6">
        <p className="text-white/50 text-[10px] font-bold uppercase tracking-[0.2em] mb-2">
          Sahely Credit Balance
        </p>
        <p className="text-[#C5A572] text-4xl font-bold tracking-tight mb-2">
          {formatPrice(balance)}
        </p>
        <p className="text-white/40 text-xs">
          Use credit toward bookings & services
        </p>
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
