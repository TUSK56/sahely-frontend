import { useCallback, useEffect, useState } from "react";
import { getUpcomingOwnerBookingCards } from "@/src/services/ownerBookingsService";
import type { UpcomingRenterCard } from "@/src/types/ownerRenters";

export function useUpcomingRenterBookings() {
  const [bookings, setBookings] = useState<UpcomingRenterCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getUpcomingOwnerBookingCards();
      setBookings(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load upcoming renters");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  return { bookings, isLoading, error, refetch: fetchBookings };
}
