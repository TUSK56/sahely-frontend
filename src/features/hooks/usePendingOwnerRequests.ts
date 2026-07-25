import { useCallback, useEffect, useState } from "react";
import {
  approveOwnerBooking,
  getPendingOwnerRequestCards,
  rejectOwnerBooking,
} from "@/src/services/ownerBookingsService";
import { notifyBookingsChanged } from "@/src/lib/bookingsSync";
import type { PendingRequest } from "@/src/app/owner/requests/data/types";

// A failed approve/reject must never be confused with a failed list load —
// `error` is reserved exclusively for `fetchRequests` (drives the page's
// full-list error screen); a mutation failure only ever affects the one
// request it was attempted on, so it's tracked separately here and scoped
// to that request's id, leaving every other pending request visible.
export interface PendingRequestActionError {
  id: string;
  message: string;
}

export function usePendingOwnerRequests() {
  const [requests, setRequests] = useState<PendingRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actioningId, setActioningId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<PendingRequestActionError | null>(null);

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getPendingOwnerRequestCards();
      setRequests(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load pending requests");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const approve = useCallback(
    async (id: string) => {
      setActioningId(id);
      setActionError(null);
      try {
        await approveOwnerBooking(id);
        setRequests((prev) => prev.filter((r) => r.id !== id));
        notifyBookingsChanged();
        await fetchRequests();
      } catch (e) {
        setActionError({
          id,
          message: e instanceof Error ? e.message : "Failed to approve the booking",
        });
      } finally {
        setActioningId(null);
      }
    },
    [fetchRequests]
  );

  const reject = useCallback(
    async (id: string) => {
      setActioningId(id);
      setActionError(null);
      try {
        await rejectOwnerBooking(id);
        setRequests((prev) => prev.filter((r) => r.id !== id));
        notifyBookingsChanged();
        await fetchRequests();
      } catch (e) {
        setActionError({
          id,
          message: e instanceof Error ? e.message : "Failed to decline the booking",
        });
      } finally {
        setActioningId(null);
      }
    },
    [fetchRequests]
  );

  return { requests, isLoading, error, refetch: fetchRequests, approve, reject, actioningId, actionError };
}
