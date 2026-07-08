"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import type { ChecklistItem } from "../data/types";

interface BookingDetailChecklistProps {
  note: string;
  items: ChecklistItem[];
}

export function BookingDetailChecklist({ note, items }: BookingDetailChecklistProps) {
  const [checklist, setChecklist] = useState(items);

  function toggleItem(id: string) {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  }

  return (
    <div className="mt-6">
      <div className=" flex items-center justify-between">
        <div>
          <h3 className="text-md font-bold text-[#1B2A4E]">Pre-arrival checklist</h3>
          <span className="text-xs text-gray-400 max-w-xs py-1.5">{note}</span>
        </div>
        <span className="text-xs  text-[#967B34] 
        bg-[#FDF6E3] px-2 py-1.5 rounded-md">
          Opens 24h before
        </span>
      </div>

      <div className="flex flex-col gap-6 rounded-2xl border border-[#EDEBE6] bg-white p-4 mt-3">
        {checklist.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => toggleItem(item.id)}
            className="flex items-center gap-3 border-b border-gray-50 pb-2 last:border-b-0 last:pb-0 text-left cursor-pointer"
          >
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center
                 rounded-md border ${
                item.done
                  ? "border-[#15803D] bg-[#15803D]"
                  : "border-[#C5A572] bg-white"
              }`}
            >
              {item.done && <Check size={12} className="text-white" />}
            </span>
            <span
              className={`text-sm ${
                item.done ? "text-[#1A1A1A]" : "text-[#5E6470]"
              }`}
            >
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
