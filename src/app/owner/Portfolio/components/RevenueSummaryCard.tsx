import { Sparkles } from "lucide-react";
import type { PriceComparison } from "../data/types";

interface RevenueSummaryCardProps {
  comparison: PriceComparison;
}

function formatUsd(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function RevenueSummaryCard({ comparison }: RevenueSummaryCardProps) {
  const efficiencyScore = Math.round((comparison.adr / comparison.basePrice) * 100);

  return (
    <div className="relative overflow-hidden bg-[#FBF3E4] rounded-2xl border border-[#F2E2C2] p-5 sm:p-6 flex-1">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#C5A572]/10 rounded-full pointer-events-none" />

      <div className="relative">
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#C5A572] mb-2">
          {comparison.eyebrow}
        </p>
        <span className="text-base  text-[#1B2A41] mb-5">{comparison.title}</span>

        <div className="flex items-center gap-4 mb-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9CA3AF] mb-1">
              Achieved ADR
            </p>
            <span className="text-2xl  text-[#1B2A41]">
              {formatUsd(comparison.adr)}
            </span>
          </div>
          <span className="text-2xl font-light text-[#D8D0BE]">/</span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9CA3AF] mb-1">
              Target Base
            </p>
            <span className="text-2xl  text-[#B3AFA4]">
              {formatUsd(comparison.basePrice)}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4">
          <span className="flex items-center gap-1.5 text-sm  text-[#C5A572] mb-1.5">
            <Sparkles className="w-4 h-4" />
            Efficiency Score: {efficiencyScore}%
          </span>
          <p className="text-xs text-[#5E6470] leading-relaxed">
            {comparison.efficiencyNote}
          </p>
        </div>
      </div>
    </div>
  );
}
