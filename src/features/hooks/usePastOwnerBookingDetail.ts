import { useCallback, useEffect, useState } from "react";
import { getPastOwnerBookingDetail } from "@/src/services/ownerBookingsService";
import type { PastBookingDetail } from "@/src/app/owner/booking/past/data/types";

export function usePastOwnerBookingDetail(id: string | undefined) {
  const [booking, setBooking] = useState<PastBookingDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBooking = useCallback(async () => {
    if (!id) {
      setBooking(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await getPastOwnerBookingDetail(id);
      setBooking(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load the booking");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchBooking();
  }, [fetchBooking]);

  return { booking, isLoading, error, refetch: fetchBooking };
}
