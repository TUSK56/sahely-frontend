"use client";

import { useEffect, useState } from "react";
import {
  calculateBookingPrice,
  parseBookingCalculation,
} from "@/src/app/renter/booking/bookingService";
import type { BookingCalculation } from "@/src/types/booking";

interface UseBookingPriceCalculationOptions {
  propertyId?: string;
  checkIn?: string; // ISO or YYYY-MM-DD — already resolved by the caller
  checkOut?: string;
  guests?: number;
}

interface UseBookingPriceCalculationReturn {
  priceBreakdown: BookingCalculation | null;
  isLoading: boolean;
  error: string | null;
}

export function useBookingPriceCalculation({
  propertyId,
  checkIn,
  checkOut,
  guests,
}: UseBookingPriceCalculationOptions): UseBookingPriceCalculationReturn {
  const [priceBreakdown, setPriceBreakdown] = useState<BookingCalculation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!propertyId || !checkIn || !checkOut || !guests) {
      setPriceBreakdown(null);
      setError(null);
      return;
    }

    let active = true;

    async function fetchCalculation() {
      setIsLoading(true);
      try {
        const response = await calculateBookingPrice({
          property_id: propertyId!,
          check_in: checkIn!,
          check_out: checkOut!,
          number_of_guests: guests!,
        });

        if (!response.success || !response.data) {
          throw new Error("Booking price calculation failed.");
        }

        if (active) {
          setPriceBreakdown(parseBookingCalculation(response.data));
          setError(null);
        }
      } catch (err) {
        if (active) {
          setPriceBreakdown(null);
          setError(err instanceof Error ? err.message : "Could not calculate the price breakdown.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    fetchCalculation();

    return () => {
      active = false;
    };
  }, [propertyId, checkIn, checkOut, guests]);

  return { priceBreakdown, isLoading, error };
}