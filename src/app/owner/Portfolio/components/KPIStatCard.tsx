import { ArrowUpRight } from "lucide-react";
import type { KPIStat } from "../data/types";

interface KPIStatCardProps {
  stat: KPIStat;
}

export function KPIStatCard({ stat }: KPIStatCardProps) {
  const isPositive = stat.changeTone === "positive";

  return (
<div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-4 sm:p-5 flex-1 min-w-0">
  <p className="text-[10px] uppercase text-[#5E6470] mb-1.5 truncate">
    {stat.eyebrow}
  </p>

  <div className="flex items-end gap-2 mb-3 flex-wrap">
    <span className="text-2xl font-normal text-[#1A1A1A]">
      {stat.value}
    </span>

    <span className="text-xs text-[#5E6470] pb-1 truncate">
      {stat.label}
    </span>
  </div>
<div className="border-t border-[#EDEBE6] pt-3 mt-3">
  <p
    className={`flex items-center gap-1 text-xs font-semibold ${
      isPositive ? "text-[#16A34A]" : "text-[#9CA3AF]"
    }`}
  >
    {isPositive ? (
      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
    ) : (
      <span className="leading-none shrink-0">—</span>
    )}
    <span className="truncate">{stat.changeText}</span>
  </p>
</div>
</div>
  );
}
