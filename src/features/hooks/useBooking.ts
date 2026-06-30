"use client";

import { useState } from "react";
import { createBooking } from "@/src/services/bookingService";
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

  const nights =
    checkIn && checkOut
      ? Math.max(
          0,
          Math.ceil(
            (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)
          )
        )
      : 0;

  const priceBreakdown: BookingPriceBreakdown | null = (() => {
    if (nights <= 0) return null;
    const subtotal = nights * pricePerNight;
    const vat = Math.round((subtotal + serviceFee) * 0.14);
    return {
      nights,
      pricePerNight,
      subtotal,
      serviceFee,
      vat,
      total: subtotal + serviceFee + vat,
    };
  })();

  async function handleBook(propertyId: string) {
    if (!checkIn || !checkOut) {
      setBookingError("Please select check-in and check-out dates.");
      return;
    }
    if (nights <= 0) {
      setBookingError("Check-out must be after check-in.");
      return;
    }

    const payload: BookingPayload = {
      propertyId,
      checkIn: checkIn.toISOString(),
      checkOut: checkOut.toISOString(),
      guests,
    };

    setIsSubmitting(true);
    setBookingError(null);

    try {
      const response = await createBooking(payload);
      setBookingResponse(response);
      setBookingSuccess(true);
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
