"use client";

import type { BrokerHistoryFilter } from "@/src/types/broker";

const FILTERS: { label: string; value: BrokerHistoryFilter }[] = [
  { label: "All", value: "all" },
  { label: "Commissions", value: "commissions" },
  { label: "Payments", value: "payments" },
];

interface HistoryFilterTabsProps {
  active: BrokerHistoryFilter;
  onChange: (filter: BrokerHistoryFilter) => void;
}

export default function HistoryFilterTabs({ active, onChange }: HistoryFilterTabsProps) {
  return (
    <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
      {FILTERS.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          className={`shrink-0 px-5 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
            active === tab.value
              ? "bg-[#041539] text-white"
              : " text-[#1B2A41] border border-[#041539] hover:border-[#1B2A41]"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
