import { useCallback, useEffect, useState } from "react";
import { getActiveOwnerBookingCards } from "@/src/services/ownerBookingsService";
import type { ActiveBookingCard } from "@/src/types/ownerBookings";

export function useActiveOwnerBookings() {
  const [bookings, setBookings] = useState<ActiveBookingCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getActiveOwnerBookingCards();
      setBookings(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load active bookings");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  return { bookings, isLoading, error, refetch: fetchBookings };
}
