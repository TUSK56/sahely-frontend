import { useEffect, useState, useCallback } from "react";
import { getOwnerCalendar, type OwnerCalendarBooking } from "@/src/services/ownerPropertyService";

interface UseOwnerCalendarOptions {
  propertyId: string;
  /** "YYYY-MM" for the currently displayed month. */
  month: string;
}

// A booking still "holds" a date up to (but not including) checkout, unless
// it was cancelled — a cancelled booking frees the date back up.
function overlapsMonth(booking: OwnerCalendarBooking, month: string): boolean {
  const checkInMonth = booking.checkIn.slice(0, 7);
  const checkOutMonth = booking.checkOut.slice(0, 7);
  return checkInMonth <= month && checkOutMonth >= month;
}

export function useOwnerCalendar({ propertyId, month }: UseOwnerCalendarOptions) {
  const [bookings, setBookings] = useState<OwnerCalendarBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCalendar = useCallback(async () => {
    if (!propertyId) {
      setBookings([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const all = await getOwnerCalendar(month);
      setBookings(
        all.filter(
          (b) =>
            b.propertyId === propertyId &&
            b.status !== "CANCELLED" &&
            overlapsMonth(b, month)
        )
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load calendar");
    } finally {
      setIsLoading(false);
    }
  }, [propertyId, month]);

  useEffect(() => {
    fetchCalendar();
  }, [fetchCalendar]);

  return { bookings, isLoading, error, refetch: fetchCalendar };
}
