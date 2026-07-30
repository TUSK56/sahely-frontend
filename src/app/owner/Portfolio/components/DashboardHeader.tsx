"use client";

import type { TimeRange } from "../data/types";

interface DashboardHeaderProps {
  activeRange: TimeRange;
  onRangeChange: (range: TimeRange) => void;
}

const RANGE_TABS: { value: TimeRange; label: string }[] = [
  { value: "yearly", label: "Yearly" },
  { value: "monthly", label: "Monthly" },
  { value: "weekly", label: "Weekly" },
];

export function DashboardHeader({ activeRange, onRangeChange }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <p className="
  font-normal
  text-[16px]
  leading-[24px]
  tracking-[0px]
  align-middle
 text-[#0F1E2D]">
          Elite Property Intelligence Dashboard
        </p>
        <p className="
  font-inter
  font-normal
  text-[16px]
  leading-[24px]
  tracking-[0px]
  align-middle
  text-[#44474C] max-w-lg
">
          Strategic portfolio performance monitoring and revenue optimization insights.
        </p>
      </div>

   <div className="flex items-center gap-1 sm:gap-2 shrink-0 bg-white rounded-full border border-[#EDEBE6] shadow-sm p-1 max-w-full overflow-x-auto">
  {RANGE_TABS.map((tab) => (
    <button
      key={tab.value}
      type="button"
      onClick={() => onRangeChange(tab.value)}
      className={`px-3.5 sm:px-5 py-2 rounded-full
        font-normal
        text-[11px] sm:text-[12px]
        leading-[16px]
        tracking-[1.2px]
        text-center
        uppercase
        align-middle
        transition-colors
        cursor-pointer
        whitespace-nowrap
        shrink-0
        min-h-11 sm:min-h-0
        ${
          activeRange === tab.value
            ? "bg-[#1B2A41] text-white shadow-sm"
            : "text-[#1B2A41] hover:border-[#1B2A41]/40"
        }`}
    >
      {tab.label}
    </button>
  ))}
</div>
    </div>
  );
}
