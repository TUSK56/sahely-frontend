"use client";

import { useState, useEffect, useRef } from "react";
import {
  calculateBookingPrice,
  createBooking,
} from "@/src/app/renter/booking/bookingService";
import { payWithWallet } from "@/src/lib/api/payment";
import { sanitizeMoneyErrorMessage } from "@/src/lib/utils";
import type { BookingPayload, BookingPriceBreakdown, BookingResponse } from "@/src/types/booking";

interface UseBookingOptions {
  propertyId: string;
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
  isPriceLoading: boolean;
  priceError: string | null;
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
}: UseBookingOptions): UseBookingReturn {
  const isBookingInFlight = useRef(false);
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
  const [isPriceLoading, setIsPriceLoading] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);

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

  // Fetch backend calculation when inputs change. The backend is the only source of
  // truth for pricing — on any failure we surface `priceError` and leave
  // `priceBreakdown` null rather than inventing a client-computed estimate (a
  // fabricated total here is exactly what caused the wallet-pay amount mismatch).
  useEffect(() => {
    if (!checkIn || !checkOut || nights <= 0) {
      setPriceBreakdown(null);
      setPriceError(null);
      return;
    }

    let active = true;

    async function fetchCalculation() {
      setIsPriceLoading(true);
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
          const securityDeposit = Number(apiData.security_deposit);
          const total = Number(apiData.total_charged);
          setPriceBreakdown({
            nights: apiData.number_of_nights,
            pricePerNight: apiData.number_of_nights > 0 ? subtotal / apiData.number_of_nights : 0,
            subtotal,
            serviceFee: serviceFeeAmount,
            securityDeposit,
            // Exact remainder of backend-given numbers, never an assumed rate — the
            // backend doesn't break this portion out into its own field.
            otherFees: total - subtotal - serviceFeeAmount - securityDeposit,
            total,
          });
          setPriceError(null);
        }
      } catch (err) {
        if (active) {
          setPriceBreakdown(null);
          setPriceError(
            err instanceof Error ? err.message : "Could not calculate the price for these dates."
          );
        }
      } finally {
        if (active) setIsPriceLoading(false);
      }
    }

    fetchCalculation();

    return () => {
      active = false;
    };
  }, [checkIn, checkOut, guests, nights, propertyId]);

  async function handleBook(propertyId: string) {
    // Guards against a fast double-click/double-tap firing this twice before
    // React re-renders the button's `disabled` state — `isSubmitting` is state
    // and lags one render behind the click; this ref is checked synchronously.
    if (isBookingInFlight.current) return;

    if (!checkIn || !checkOut) {
      setBookingError("Please select check-in and check-out dates.");
      return;
    }
    if (nights <= 0) {
      setBookingError("Check-out must be after check-in.");
      return;
    }

    isBookingInFlight.current = true;
    setIsSubmitting(true);
    setBookingError(null);

    try {
      const response = await createBooking({
        property_id: propertyId,
        check_in: checkIn.toISOString().split("T")[0]!,
        check_out: checkOut.toISOString().split("T")[0]!,
        number_of_guests: guests,
      });

      if (!response.success || !response.data?.booking) {
        throw new Error("Invalid response from server.");
      }

      // The booking is nested under `data.booking`, not `data` itself —
      // `POST /bookings` also returns a sibling `data.payment` object that
      // only carries a `booking_id` cross-reference, not booking fields.
      const apiData = response.data.booking;

      // POST /bookings only opens a payment hold — it expires (and the
      // booking gets cancelled) unless payment is actually taken, so it
      // never shows up as a real reservation. Settle it from the renter's
      // wallet balance right away so the booking is genuinely confirmed.
      //
      // The real failure reason (insufficient balance, validation, network,
      // auth) is preserved and shown — only the one known way piastres could
      // leak into that message (the insufficient-balance case) gets rewritten,
      // never a blanket "couldn't be completed" regardless of cause.
      try {
        const paymentResponse = await payWithWallet(apiData.id);
        if (!paymentResponse.success) {
          throw new Error(paymentResponse.message || "Payment was declined.");
        }
      } catch (paymentErr) {
        const rawMessage =
          paymentErr instanceof Error ? paymentErr.message : "Payment was declined.";
        throw new Error(
          `Your reservation was created, but the payment couldn't be completed: ${sanitizeMoneyErrorMessage(rawMessage)}`
        );
      }

      // Passed through exactly as returned by the backend — never collapsed
      // into an invented "confirmed"/"failed" pair.
      setBookingResponse({
        id: apiData.id,
        bookingRef: apiData.bookingRef,
        status: apiData.status,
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
      isBookingInFlight.current = false;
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
    isPriceLoading,
    priceError,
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
