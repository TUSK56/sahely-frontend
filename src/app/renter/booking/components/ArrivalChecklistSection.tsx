"use client";

import { useArrivalChecklist } from "../hooks/useArrivalChecklist";
import { ArrivalChecklist } from "./ArrivalChecklist";
import { ArrivalChecklistProgress } from "./ArrivalChecklistProgress";

interface ArrivalChecklistSectionProps {
  variant: "active" | "all-bookings";
  bookingId?: string;
  onReportIssue?: () => void;
}

export function ArrivalChecklistSection({
  variant,
  bookingId,
  onReportIssue,
}: ArrivalChecklistSectionProps) {
  const { items, loading, error, toggleItem, percentComplete } =
    useArrivalChecklist(
      bookingId,
      variant === "active" ? { forceLive: true } : undefined
    );

  if (variant === "all-bookings") {
    if (!items || items.length === 0) return null;
    return (
      <ArrivalChecklistProgress items={items} percentComplete={percentComplete} />
    );
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5 text-sm text-[#5E6470]">
        Loading checklist…
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5 text-sm text-red-500">
        {error}
      </div>
    );
  }

  return (
    <ArrivalChecklist
      items={items ?? []}
      onToggle={toggleItem}
      onReportIssue={onReportIssue}
    />
  );
}