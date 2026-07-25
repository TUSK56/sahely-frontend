import { useCallback, useEffect, useState } from "react";
import { getDeclinedOwnerRequestCards } from "@/src/services/ownerBookingsService";
import type { DeclinedRequest } from "@/src/app/owner/requests/data/types";

export function useDeclinedOwnerRequests() {
  const [requests, setRequests] = useState<DeclinedRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getDeclinedOwnerRequestCards();
      setRequests(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load declined requests");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return { requests, isLoading, error, refetch: fetchRequests };
}
