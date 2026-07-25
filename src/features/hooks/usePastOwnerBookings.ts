import { useCallback, useEffect, useState } from "react";
import { getPastOwnerBookingCards } from "@/src/services/ownerBookingsService";
import type { PastBookingCard } from "@/src/types/ownerBookings";

export function usePastOwnerBookings() {
  const [bookings, setBookings] = useState<PastBookingCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getPastOwnerBookingCards();
      setBookings(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load past bookings");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  return { bookings, isLoading, error, refetch: fetchBookings };
}
