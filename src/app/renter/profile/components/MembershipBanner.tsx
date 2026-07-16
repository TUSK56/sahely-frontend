"use client";

import { ChevronRight, LucideIcon, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

interface MembershipBannerProps {
  tier: string;
  extraInfo?: string;
  icon?: LucideIcon;
  href?: string;
  bgColor?: string;
  iconBg?:string;
  iconBgColor?: string;
  iconColor?: string;
  showChevron?: boolean;
}

export default function MembershipBanner({
  tier,
  extraInfo,
  icon: Icon = Sparkles,
  href = "/renter/mawsem",
  bgColor = "bg-[#1B2A41]",
  iconBgColor = "bg-[#C5A572]/20",
  iconColor = "text-[#C5A572]",
  showChevron = false,
}: MembershipBannerProps) {
  const router = useRouter();
  const t = useTranslations("Profile");
  return (
    <button onClick={() => router.push(href)} className="w-full text-left cursor-pointer">
      <div className={`${bgColor} rounded-2xl px-5 py-6.5 flex items-center gap-3 hover:opacity-95 transition-opacity`}>
        <div className={`w-9 h-9 rounded-full ${iconBgColor} flex items-center justify-center shrink-0`}>
          <Icon className={`w-4 h-4 ${iconColor}`} />
        </div>
        <div className="flex flex-col gap-0.5 min-w-0 flex-1">
          <p className="text-white text-sm font-semibold">{tier}</p>
          <span className="text-gray-300 text-xs font-medium truncate block">
            {extraInfo || t("exclusiveBenefits")}
          </span>
        </div>
        {showChevron && <ChevronRight className="w-4 h-4 text-white/40 shrink-0" />}
      </div>
    </button>
  );
}
