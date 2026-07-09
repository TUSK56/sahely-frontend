"use client";

import { useRouter } from "next/navigation";
import type { BrokerCommissionStat } from "@/src/types/broker";

const STAT_VALUE_COLOR: Record<BrokerCommissionStat["status"], string> = {
  live: "text-white",
  pending: "text-[#FFDF9D]",
  issue: "text-[#BA1A1A]",
  cancelled: "text-white",
};

interface CommissionSummaryCardProps {
  commissionEarned: number;
  currency: string;
  seasonLabel: string;
  stats: BrokerCommissionStat[];
}

export function CommissionSummaryCard({
  commissionEarned,
  currency,
  seasonLabel,
  stats,
}: CommissionSummaryCardProps) {
  const router = useRouter();

  return (
    <div className="bg-[#1B2A41] rounded-2xl p-6 sm:p-7">
      <p className="text-[#8392BC] text-xs mb-2">{seasonLabel}</p>
      <p className="text-[#FFDF9D] text-xl sm:text-2xl font-bold tracking-tight mb-6">
        {currency} {commissionEarned.toLocaleString()}
      </p>

      <div className="flex items-stretch bg-[#0000001A] p-3 rounded-lg">
        {stats.map((stat, index) => (
          <div
            key={stat.status}
           
            className={`flex-1 text-center  ${
              index !== 0 ? "border-l border-white/10" : ""
            } `}
          >
            <p className={`text-xl sm:text-2xl font-bold ${STAT_VALUE_COLOR[stat.status]}`}>
              {stat.count}
            </p>
            <p className="text-white/40 text-[10px]  uppercase tracking-widest mt-1">
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
