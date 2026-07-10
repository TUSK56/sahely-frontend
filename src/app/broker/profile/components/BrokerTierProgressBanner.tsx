import { FaAward } from "react-icons/fa6";
import type { BrokerTierInfo } from "@/src/types/broker";

interface BrokerTierProgressBannerProps {
  tier: BrokerTierInfo;
}

export function BrokerTierProgressBanner({ tier }: BrokerTierProgressBannerProps) {
  const progress = Math.min(100, Math.max(0, tier.progressPercent));

  return (
    <div className="bg-[#1B2A41] rounded-2xl px-5 py-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C5A57259]">
  <FaAward className="h-4 w-4 text-[#C5A572]" />
</div>
        <p className="text-white text-sm font-bold">
          {tier.name} Tier · {tier.ratePercent}% commission
        </p>
      </div>

      <div className="w-full h-2 rounded-full bg-[#1A2A42] overflow-hidden mb-2">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#B8965A] to-[#EBD5A2]"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="text-white/50 text-xs">{tier.progressCaption}</p>
    </div>
  );
}
