"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { getChecklistDisplayItems } from "@/src/features/bookings/checklistCatalog";
import type { ChecklistItem, ChecklistKind, ChecklistRole } from "@/src/types/checklist";

interface ChecklistFormProps {
  title: string;
  description: string;
  kind: ChecklistKind;
  role: ChecklistRole;
  initialItems?: ChecklistItem[];
  completedCount?: number;
  totalCount?: number;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  onSubmit: (items: ChecklistItem[]) => Promise<unknown>;
  onReportIssue: () => void;
}

export function ChecklistForm({
  title,
  description,
  kind,
  role,
  initialItems,
  completedCount,
  totalCount,
  isLoading,
  isSubmitting,
  error,
  onSubmit,
  onReportIssue,
}: ChecklistFormProps) {
  const [items, setItems] = useState(() => getChecklistDisplayItems(kind, role, initialItems));
  const [success, setSuccess] = useState(false);
  const localCompletedCount = items.filter((item) => item.checked).length;
  const displayedCompletedCount = completedCount ?? localCompletedCount;
  const displayedTotalCount = totalCount ?? items.length;

  const toggleItem = (itemId: string) => {
    setSuccess(false);
    setItems((current) => current.map((item) => item.itemId === itemId ? { ...item, checked: !item.checked } : item));
  };

  const handleSubmit = async () => {
    await onSubmit(items.map(({ itemId, checked, notes }) => ({ itemId, checked, notes })));
    setSuccess(true);
  };

  return (
    <section className="rounded-2xl border border-[#EDEBE6] bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#1B2A41]">{title}</h2>
          <p className="mt-1 text-xs text-[#5E6470]">{description}</p>
        </div>
        <span className="shrink-0 rounded-full bg-[#F5F0E8] px-2.5 py-1 text-xs font-bold text-[#1B2A41]">
          {displayedCompletedCount}/{displayedTotalCount} DONE
        </span>
      </div>

      {isLoading ? <p className="text-sm text-[#5E6470]">Loading checklist…</p> : (
        <div className="space-y-2">
          {items.map((item) => (
            <button
              key={item.itemId}
              type="button"
              onClick={() => toggleItem(item.itemId)}
              className="flex w-full items-center gap-3 rounded-xl bg-[#F5F0E8] px-3 py-3 text-left transition-colors hover:bg-[#F9F5EC]"
            >
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${item.checked ? "bg-[#22C55E]" : "border-2 border-[#C5A572] bg-white"}`}>
                {item.checked ? <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} /> : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-[#1B2A41]">{item.label}</span>
                {item.subLabel ? <span className="mt-0.5 block text-xs text-[#5E6470]">{item.subLabel}</span> : null}
              </span>
              <span className={`shrink-0 text-xs font-semibold ${item.checked ? "text-[#22C55E]" : "text-[#5E6470]"}`}>
                {item.checked ? "VERIFIED" : "Check"}
              </span>
            </button>
          ))}

          <button type="button" onClick={onReportIssue} className="mt-2 w-full rounded-xl border border-dashed border-[#C5A572] px-4 py-3 text-xs font-bold tracking-wide text-[#1B2A41] transition-colors hover:bg-[#F5F0E8]">
            REPORT AN ISSUE TO HOST
          </button>
          {error ? <p className="text-xs text-[#EF4444]">{error}</p> : null}
          {success ? <p className="text-xs font-medium text-[#22C55E]">Checklist submitted.</p> : null}
          <button type="button" disabled={isSubmitting} onClick={() => void handleSubmit()} className="w-full rounded-xl bg-[#1B2A41] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#243552] disabled:cursor-not-allowed disabled:opacity-50">
            {isSubmitting ? "Submitting…" : "Submit checklist"}
          </button>
        </div>
      )}
    </section>
  );
}
