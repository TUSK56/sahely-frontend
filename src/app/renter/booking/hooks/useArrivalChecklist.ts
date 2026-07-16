"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getBookingChecklist } from "../bookingService";
import {
  FALLBACK_CHECKLIST,
  USE_MOCK_CHECKLIST,
  type ChecklistItem,
} from "../data/checklist";

interface UseArrivalChecklistOptions {
  // Skips the FALLBACK_CHECKLIST/USE_MOCK_CHECKLIST shortcuts and always
  // hits the real endpoint — used by the Active Booking Details page, which
  // must never show mock data. The "all-bookings" surface keeps relying on
  // the flag/fallback below until the mock is explicitly retired there.
  forceLive?: boolean;
}

export function useArrivalChecklist(
  bookingId?: string,
  options?: UseArrivalChecklistOptions
) {
  const forceLive = options?.forceLive ?? false;
  const [items, setItems] = useState<ChecklistItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchChecklist = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (!bookingId) {
        if (forceLive) {
          setItems(null);
          return;
        }
        // No booking context (e.g. the Active Booking mock stay) — keep
        // showing the fallback data so that page's checklist keeps working.
        setItems(FALLBACK_CHECKLIST);
        return;
      }

      if (USE_MOCK_CHECKLIST && !forceLive) {
        // TEMP override — see data/checklist.ts. Skips the real call.
        setItems(FALLBACK_CHECKLIST);
        return;
      }

      const response = await getBookingChecklist(bookingId);
      const data = response?.data;
      setItems(data && data.length > 0 ? data : null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load arrival checklist."
      );
      setItems(null);
    } finally {
      setLoading(false);
    }
  }, [bookingId, forceLive]);

  useEffect(() => {
    fetchChecklist();
  }, [fetchChecklist]);

  const toggleItem = useCallback((id: number) => {
    setItems((prev) =>
      prev
        ? prev.map((item) =>
            item.id === id ? { ...item, checked: !item.checked } : item
          )
        : prev
    );
  }, []);

  const checkedCount = useMemo(
    () => items?.filter((item) => item.checked).length ?? 0,
    [items]
  );
  const total = items?.length ?? 0;
  const percentComplete = total > 0 ? Math.round((checkedCount / total) * 100) : 0;

  return {
    items,
    loading,
    error,
    refetch: fetchChecklist,
    toggleItem,
    checkedCount,
    total,
    percentComplete,
  };
}
