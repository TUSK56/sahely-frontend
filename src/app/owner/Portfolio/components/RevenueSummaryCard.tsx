import { Sparkles } from "lucide-react";
import { formatCurrency } from "@/src/lib/utils";
import type { PriceComparison } from "../data/types";

interface RevenueSummaryCardProps {
  comparison: PriceComparison;
}

export function RevenueSummaryCard({ comparison }: RevenueSummaryCardProps) {
  return (
    <div className="relative overflow-hidden bg-[#FBF3E4] rounded-2xl border border-[#F2E2C2] p-4 sm:p-6 flex-1 min-w-0">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#C5A572]/10 rounded-full pointer-events-none" />

      <div className="relative">
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#C5A572] mb-2">
          {comparison.eyebrow}
        </p>
        <span className="text-base  text-[#1B2A41] mb-5">{comparison.title}</span>

        <div className="flex items-center gap-3 sm:gap-4 mb-5">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9CA3AF] mb-1 truncate">
              Achieved ADR
            </p>
            <span className="text-xl sm:text-2xl text-[#1B2A41] break-words">
              {formatCurrency(comparison.adr)}
            </span>
          </div>
          <span className="text-xl sm:text-2xl font-light text-[#D8D0BE] shrink-0">/</span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9CA3AF] mb-1 truncate">
              Target Base
            </p>
            <span className="text-xl sm:text-2xl text-[#B3AFA4] break-words">
              {formatCurrency(comparison.basePrice)}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-3.5 sm:p-4">
          <span className="flex items-center gap-1.5 text-sm  text-[#C5A572] mb-1.5">
            <Sparkles className="w-4 h-4 shrink-0" />
            Efficiency Score: {comparison.pricingEfficiency}%
          </span>
          <p className="text-xs text-[#5E6470] leading-relaxed">
            {comparison.efficiencyNote}
          </p>
        </div>
      </div>
    </div>
  );
}
