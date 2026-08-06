"use client";

import { Check, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
export interface ChecklistItem {
  id: number;
  label: string;
  checked: boolean;
  meta?: string;
}

export const INITIAL_CHECKLIST: ChecklistItem[] = [
  { id: 1, label: "Pool clean & usable", checked: true },
  { id: 2, label: "WiFi works (5G)", checked: true, meta: "Records 94.7 Mbps ↓" },
  { id: 3, label: "AC in all rooms", checked: true },
  { id: 4, label: "5 beds made & linens fresh", checked: true },
  { id: 5, label: "Beach access tags (4)", checked: false },
  { id: 6, label: "Kitchen fully equipped", checked: false },
];
interface ArrivalChecklistProps {
  items: ChecklistItem[] | null;
  loading?: boolean;
  error?: string | null;
  onToggle: (id: number) => void;
  onReportIssue?: () => void;
}

export function ArrivalChecklist({
  items,
  loading,
  error,
  onToggle,
  onReportIssue,
}: ArrivalChecklistProps) {
  const router = useRouter();
  const { basePath } = useRoleBasePath();

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5 flex items-center justify-center py-10">
        <Loader2 className="h-6 w-6 animate-spin text-[#C5A572]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5 text-center text-xs text-[#5E6470]">
        {error}
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5 text-center text-xs text-[#5E6470]">
        No arrival checklist available yet.
      </div>
    );
  }

  const checkedCount = items.filter((i) => i.checked).length;

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-[#1A1A1A] font-bold text-sm">Arrival Checklist</h3>
          <p className="text-xs text-[#5E6470] mt-0.5">
            Verify the unit matches the luxury standards promised.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-[#5E6470]">
          {checkedCount}/{items.length}
        </span>
      </div>

      {/* Checklist items */}
      <div className="flex flex-col gap-3 ">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onToggle(item.id)}
            className=" flex items-center justify-between gap-3 text-left group w-full px-3 py-3 bg-[#5E647017] rounded-xl transition-colors hover:bg-[#5E647017] cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0 ">
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                  item.checked
                    ? "bg-[#22C55E]"
                    : "border-2 border-gray-200 group-hover:border-[#22C55E]/60"
                }`}
              >
                {item.checked && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
              </div>
              <div className="min-w-0">
                <p
                  className={`text-sm leading-snug transition-colors ${
                    item.checked ? "text-[#9CA3AF]" : "text-[#1A1A1A]"
                  }`}
                >
                  {item.label}
                </p>
                {item.meta && <p className="text-xs text-[#9CA3AF] mt-0.5">{item.meta}</p>}
              </div>
            </div>
            <span
              className={`shrink-0 text-xs font-semibold ${
                item.checked ? "text-[#22C55E]" : "text-[#9CA3AF]"
              }`}
            >
              {item.checked ? "VERIFIED" : "Open"}
            </span>
          </button>
        ))}
      </div>

      {/* Report issue */}
      <button
        onClick={onReportIssue ? onReportIssue : () => router.push(`${basePath}/booking/ArrivalCheckList`)}
        className="mt-4 w-full rounded-xl border border-[#EDEBE6] py-2.5 text-xs font-semibold uppercase tracking-wide text-[#5E6470] transition-colors hover:border-[#1B2A41] hover:text-[#1B2A41] cursor-pointer"
      >
        Report an Issue to Host
      </button>
    </div>
  );
}
