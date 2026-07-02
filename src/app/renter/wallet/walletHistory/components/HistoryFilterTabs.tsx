"use client";

import type { WalletHistoryFilter } from "@/src/types/wallet";

const FILTERS: { label: string; value: WalletHistoryFilter }[] = [
  { label: "All", value: "all" },
  { label: "Payments", value: "payments" },
  { label: "Credit", value: "credit" },
  { label: "Violations", value: "violations" },
];

interface HistoryFilterTabsProps {
  active: WalletHistoryFilter;
  onChange: (filter: WalletHistoryFilter) => void;
}

export default function HistoryFilterTabs({ active, onChange }: HistoryFilterTabsProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      {FILTERS.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className={`shrink-0 px-5 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
            active === tab.value
              ? "bg-[#1B2A41] text-white shadow-sm"
              : "bg-white text-[#5E6470] border border-[#EDEBE6] hover:border-[#1B2A41] hover:text-[#1B2A41]"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
