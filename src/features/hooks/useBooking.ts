"use client";

import { useState, useEffect } from "react";
import {
  calculateBookingPrice,
  createBooking,
} from "@/src/app/renter/booking/bookingService";
import { payWithWallet } from "@/src/lib/api/payment";
import type { BookingPayload, BookingPriceBreakdown, BookingResponse } from "@/src/types/booking";

interface UseBookingOptions {
  propertyId: string;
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
  propertyId,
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
          property_id: propertyId,
          check_in: checkIn!.toISOString().split("T")[0]!,
          check_out: checkOut!.toISOString().split("T")[0]!,
          number_of_guests: guests,
        });

        if (!response.success || !response.data) {
          throw new Error("Booking price calculation failed.");
        }

        if (active) {
          const apiData = response.data;
          const subtotal = Number(apiData.base_amount);
          const serviceFeeAmount = Number(apiData.service_fee);
          const vat = Math.round((subtotal + serviceFeeAmount) * 0.14);
          setPriceBreakdown({
            nights: apiData.number_of_nights,
            pricePerNight: apiData.number_of_nights > 0 ? subtotal / apiData.number_of_nights : 0,
            subtotal,
            serviceFee: serviceFeeAmount,
            vat,
            total: subtotal + serviceFeeAmount + vat,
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
  }, [checkIn, checkOut, guests, nights, pricePerNight, serviceFee, propertyId]);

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

      if (!response.success || !response.data) {
        throw new Error("Invalid response from server.");
      }

      const apiData = response.data;

      // POST /bookings only opens a payment hold — it expires (and the
      // booking gets cancelled) unless payment is actually taken, so it
      // never shows up as a real reservation. Settle it from the renter's
      // wallet balance right away so the booking is genuinely confirmed.
      //
      // A failure here (insufficient balance, no funding source, etc.) is a
      // real rejection from the payment endpoint, not a malformed request —
      // it can arrive either as a thrown ApiError (non-2xx) or as a resolved
      // `{ success: false }` body, so both are caught and turned into one
      // clear, actionable message instead of the raw backend error text.
      try {
        const paymentResponse = await payWithWallet(apiData.id);
        if (!paymentResponse.success) {
          throw new Error(paymentResponse.message || "Payment was declined.");
        }
      } catch {
        throw new Error(
          "Your reservation was created, but the payment couldn't be completed. Please add funds to your wallet from the Wallet page and try again."
        );
      }

      setBookingResponse({
        id: apiData.id,
        bookingRef: apiData.bookingRef,
        status: apiData.status === "cancelled" ? "failed" : "confirmed",
        propertyId: apiData.propertyId,
        checkIn: apiData.checkIn,
        checkOut: apiData.checkOut,
        guests: apiData.numberOfGuests,
        totalPrice: apiData.totalPrice,
        currency: apiData.currency,
      });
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
