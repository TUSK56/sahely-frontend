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

  return (
    <ArrivalChecklist
      items={items}
      loading={loading}
      error={error}
      onToggle={toggleItem}
      onReportIssue={onReportIssue}
    />
  );
}
