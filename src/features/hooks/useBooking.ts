"use client";

import { useState, useEffect } from "react";
import {
  calculateBookingPrice,
  createBooking,
} from "@/src/app/renter/booking/bookingService";
import type { BookingPayload, BookingPriceBreakdown, BookingResponse } from "@/src/types/booking";

interface UseBookingOptions {
  pricePerNight: number;
  serviceFee: number;
}

interface UseBookingReturn {
  checkIn: Date | null;
  checkOut: Date | null;
  guests: number;
  adults: number;
  children: number;
  infants: number;
  isSubmitting: boolean;
  bookingError: string | null;
  bookingSuccess: boolean;
  bookingResponse: BookingResponse | null;
  priceBreakdown: BookingPriceBreakdown | null;
  setCheckIn: (date: Date | null) => void;
  setCheckOut: (date: Date | null) => void;
  setGuests: (count: number) => void;
  setAdults: (count: number) => void;
  setChildren: (count: number) => void;
  setInfants: (count: number) => void;
  handleBook: (propertyId: string) => Promise<void>;
  resetBooking: () => void;
}

export function useBooking({
  pricePerNight,
  serviceFee,
}: UseBookingOptions): UseBookingReturn {
  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [guests, setGuests] = useState(1);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingResponse, setBookingResponse] = useState<BookingResponse | null>(null);
  const [priceBreakdown, setPriceBreakdown] = useState<BookingPriceBreakdown | null>(null);

  const nights =
    checkIn && checkOut
      ? Math.max(
          0,
          Math.ceil(
            (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)
          )
        )
      : 0;

  // Track guest counts. If adults/children/infants change, update guests
  useEffect(() => {
    setGuests(adults + children);
  }, [adults, children]);

  // Fetch backend calculation when inputs change
  useEffect(() => {
    if (!checkIn || !checkOut || nights <= 0) {
      setPriceBreakdown(null);
      return;
    }

    let active = true;

    async function fetchCalculation() {
      try {
        const response = await calculateBookingPrice({
          property_id: "dummy-id", // will be overwritten by target property if API needs it
          check_in: checkIn!.toISOString().split("T")[0]!,
          check_out: checkOut!.toISOString().split("T")[0]!,
          number_of_guests: guests,
        });

        if (active && response.status === "success" && response.data) {
          const apiData = response.data;
          setPriceBreakdown({
            nights: apiData.nights,
            pricePerNight: apiData.price_per_night,
            subtotal: apiData.subtotal,
            serviceFee: apiData.service_fee,
            vat: apiData.vat,
            total: apiData.total,
          });
        }
      } catch (err) {
        // Fallback to local calculation on calculation endpoint failure
        if (active) {
          const subtotal = nights * pricePerNight;
          const vat = Math.round((subtotal + serviceFee) * 0.14);
          setPriceBreakdown({
            nights,
            pricePerNight,
            subtotal,
            serviceFee,
            vat,
            total: subtotal + serviceFee + vat,
          });
        }
      }
    }

    fetchCalculation();

    return () => {
      active = false;
    };
  }, [checkIn, checkOut, guests, nights, pricePerNight, serviceFee]);

  async function handleBook(propertyId: string) {
    if (!checkIn || !checkOut) {
      setBookingError("Please select check-in and check-out dates.");
      return;
    }
    if (nights <= 0) {
      setBookingError("Check-out must be after check-in.");
      return;
    }

    setIsSubmitting(true);
    setBookingError(null);

    try {
      const response = await createBooking({
        property_id: propertyId,
        check_in: checkIn.toISOString().split("T")[0]!,
        check_out: checkOut.toISOString().split("T")[0]!,
        number_of_guests: guests,
      });

      if (response.status === "success" && response.data) {
        const apiData = response.data;
        setBookingResponse({
          id: apiData.id,
          bookingRef: apiData.booking_ref,
          status: apiData.status === "cancelled" ? "failed" : "confirmed",
          propertyId: apiData.property_id,
          checkIn: apiData.check_in,
          checkOut: apiData.check_out,
          guests: apiData.number_of_guests,
          totalPrice: apiData.total_price,
          currency: apiData.currency,
        });
        setBookingSuccess(true);
      } else {
        throw new Error("Invalid response from server.");
      }
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : "Booking failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function resetBooking() {
    setCheckIn(null);
    setCheckOut(null);
    setGuests(1);
    setAdults(1);
    setChildren(0);
    setInfants(0);
    setBookingError(null);
    setBookingSuccess(false);
    setBookingResponse(null);
    setPriceBreakdown(null);
  }

  return {
    checkIn,
    checkOut,
    guests,
    adults,
    children,
    infants,
    isSubmitting,
    bookingError,
    bookingSuccess,
    bookingResponse,
    priceBreakdown,
    setCheckIn,
    setCheckOut,
    setGuests,
    setAdults,
    setChildren,
    setInfants,
    handleBook,
    resetBooking,
  };
}
