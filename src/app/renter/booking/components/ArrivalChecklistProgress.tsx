"use client";

import { Check } from "lucide-react";
import type { ChecklistItem } from "../data/checklist";

interface ArrivalChecklistProgressProps {
  items: ChecklistItem[];
  percentComplete: number;
  onToggle?: (id: number) => void;
}

export function ArrivalChecklistProgress({
  items,
  percentComplete,
  onToggle,
}: ArrivalChecklistProgressProps) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[#1A1A1A] font-bold text-sm">Arrival Checklist</h3>
        <span className="text-xs font-semibold text-[#C5A572]">
          {percentComplete}% Complete
        </span>
      </div>

      <div className="w-full h-1.5 rounded-full bg-[#EEF0FA] overflow-hidden mb-5">
        <div
          className="h-full rounded-full bg-[#C5A572] transition-all"
          style={{ width: `${percentComplete}%` }}
        />
      </div>

      <div className="flex flex-col gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            onClick={onToggle ? () => onToggle(item.id) : undefined}
            className={`flex items-center gap-3 w-full ${
              onToggle ? "cursor-pointer" : ""
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                item.checked
                  ? "bg-green-100 text-green-600"
                  : "border-2 border-gray-200"
              }`}
            >
              {item.checked && <Check className="w-3 h-3" strokeWidth={3} />}
            </span>
            <span
              className={`text-sm leading-snug ${
                item.checked ? "text-[#1A1A1A]" : "text-[#9CA3AF]"
              }`}
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
