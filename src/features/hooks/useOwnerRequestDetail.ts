import { useCallback, useEffect, useState } from "react";
import {
  approveOwnerBooking,
  getOwnerRequestDetail,
  rejectOwnerBooking,
} from "@/src/services/ownerBookingsService";
import { notifyBookingsChanged } from "@/src/lib/bookingsSync";
import type { RequestDetail } from "@/src/app/owner/requests/data/types";

export function useOwnerRequestDetail(id: string | undefined) {
  const [request, setRequest] = useState<RequestDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchRequest = useCallback(async () => {
    if (!id) {
      setRequest(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await getOwnerRequestDetail(id);
      setRequest(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load the request");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRequest();
  }, [fetchRequest]);

  const approve = useCallback(async (): Promise<boolean> => {
    if (!id) return false;
    setIsSubmitting(true);
    try {
      await approveOwnerBooking(id);
      notifyBookingsChanged();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to approve the booking");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [id]);

  const reject = useCallback(async (): Promise<boolean> => {
    if (!id) return false;
    setIsSubmitting(true);
    try {
      await rejectOwnerBooking(id);
      notifyBookingsChanged();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to decline the booking");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [id]);

  return { request, isLoading, error, refetch: fetchRequest, approve, reject, isSubmitting };
}
