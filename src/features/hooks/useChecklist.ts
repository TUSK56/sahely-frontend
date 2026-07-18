"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getArrivalChecklist,
  submitArrivalChecklist,
  submitDepartureChecklist,
} from "@/src/lib/api/checklists";
import { ApiError } from "@/src/lib/api/client";
import type { Checklist, ChecklistItem, ChecklistRole, ChecklistSubmitPayload } from "@/src/types/checklist";

type ChecklistFlow = "arrival" | "departure";

function useChecklist(bookingId: string | undefined, role: ChecklistRole, flow: ChecklistFlow) {
  const [checklist, setChecklist] = useState<Checklist | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(bookingId));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!bookingId) {
      setChecklist(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      // The backend currently exposes GET only for arrival checklists.
      // A departure checklist starts empty until it is submitted.
      const result = flow === "arrival" ? await getArrivalChecklist(bookingId, role) : null;
      setChecklist(result);
    } catch (caught) {
      if (caught instanceof ApiError) setError(caught.message);
      else setError("Failed to load checklist.");
    } finally {
      setIsLoading(false);
    }
  }, [bookingId, flow, role]);

  useEffect(() => {
    const timer = window.setTimeout(() => void refetch(), 0);
    return () => window.clearTimeout(timer);
  }, [refetch]);

  const submit = useCallback(
    async (items: ChecklistItem[]) => {
      if (!bookingId) throw new Error("A booking is required to submit a checklist.");
      setIsSubmitting(true);
      setError(null);
      try {
        const payload: ChecklistSubmitPayload = { items };
        const saved =
          flow === "arrival"
            ? await submitArrivalChecklist(bookingId, role, payload)
            : await submitDepartureChecklist(bookingId, role, payload);
        setChecklist(saved);
        return saved;
      } catch (caught) {
        const message = caught instanceof Error ? caught.message : "Failed to submit checklist.";
        setError(message);
        throw caught;
      } finally {
        setIsSubmitting(false);
      }
    },
    [bookingId, flow, role]
  );

  return { checklist, isLoading, isSubmitting, error, refetch, submit };
}

export function useArrivalChecklist(bookingId: string | undefined, role: ChecklistRole = "renter") {
  return useChecklist(bookingId, role, "arrival");
}

export function useDepartureChecklist(bookingId: string | undefined, role: ChecklistRole = "renter") {
  return useChecklist(bookingId, role, "departure");
}
