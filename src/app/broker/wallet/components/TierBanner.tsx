import { Star } from "lucide-react";
import type { BrokerTierInfo } from "@/src/types/broker";

interface TierBannerProps {
  tier: BrokerTierInfo;
}

export function TierBanner({ tier }: TierBannerProps) {
  return (
    <div className="flex items-center justify-between gap-4 bg-white rounded-2xl border border-[#EDEBE6] px-5 py-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-[#C5A3581A] flex items-center justify-center shrink-0">
          <Star className="w-4 h-4 text-[#C5A358]" fill="#C5A358" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#1B2A41]">
            {tier.name} tier · {tier.ratePercent}% rate
          </p>
          <p className="text-xs text-[#9CA3AF]">
            avg {tier.currency} {tier.avgCommission.toLocaleString()} per booking
          </p>
        </div>
      </div>

      <p className="text-xs text-[#C5A358] shrink-0">{tier.nextTierEta}</p>
    </div>
  );
}
