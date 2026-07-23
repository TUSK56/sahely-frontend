import { useCallback, useEffect, useState } from "react";
import { getApprovedOwnerRequestCards } from "@/src/services/ownerBookingsService";
import type { ApprovedRequest } from "@/src/app/owner/requests/data/types";

export function useApprovedOwnerRequests() {
  const [requests, setRequests] = useState<ApprovedRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getApprovedOwnerRequestCards();
      setRequests(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load approved requests");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return { requests, isLoading, error, refetch: fetchRequests };
}
