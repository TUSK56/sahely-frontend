import { useCallback, useEffect, useState } from "react";
import { getActiveOwnerBookingDetail } from "@/src/services/ownerBookingsService";
import type { ActiveBookingDetail } from "@/src/app/owner/booking/active/data/types";

export function useActiveOwnerBookingDetail(id: string | undefined) {
  const [booking, setBooking] = useState<ActiveBookingDetail | null>(null);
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
      const data = await getActiveOwnerBookingDetail(id);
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
