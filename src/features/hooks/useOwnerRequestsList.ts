import { useCallback, useEffect, useState } from "react";
import { onBookingsChanged } from "@/src/lib/bookingsSync";

// Shared list-fetch shape behind Pending/Approved/Declined owner request
// tabs — isolates the fetch/loading/error bookkeeping so each tab's hook is
// just this plus whatever tab-specific actions it needs (Pending layers
// approve/reject on top; Approved/Declined are pure display and use this
// directly). Also listens for notifyBookingsChanged() (fired by approve/
// reject elsewhere) so an already-mounted Approved/Declined tab refetches
// on its own instead of requiring a manual page refresh.
export function useOwnerRequestsList<T>(fetcher: () => Promise<T[]>) {
  const [requests, setRequests] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetcher();
      setRequests(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load requests");
    } finally {
      setIsLoading(false);
    }
  }, [fetcher]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  useEffect(() => onBookingsChanged(fetchRequests), [fetchRequests]);

  return { requests, isLoading, error, refetch: fetchRequests };
}
