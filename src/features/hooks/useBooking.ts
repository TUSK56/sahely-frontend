"use client";

import { useState, useEffect, useRef } from "react";
import {
  calculateBookingPrice,
  createBooking,
} from "@/src/app/renter/booking/bookingService";
import type { BookingPayload, BookingPriceBreakdown, BookingResponse } from "@/src/types/booking";
import { toDateOnlyString } from "@/src/lib/utils";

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

  // A booking error from a previous date range must never survive onto a new
  // selection — nothing else clears it once the dates change (handleBook only
  // resets it right before its own next attempt), so without this a stale
  // rejection from an earlier range kept showing in the Order Summary even
  // after the renter picked a different, actually-available range.
  useEffect(() => {
    setBookingError(null);
  }, [checkIn, checkOut]);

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
          check_in: toDateOnlyString(checkIn!),
          check_out: toDateOnlyString(checkOut!),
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
        check_in: toDateOnlyString(checkIn),
        check_out: toDateOnlyString(checkOut),
        number_of_guests: guests,
      });

      if (!response.success || !response.data?.booking) {
        throw new Error("Invalid response from server.");
      }

      // The booking is nested under `data.booking`, not `data` itself —
      // `POST /bookings` also returns a sibling `data.payment` object that
      // only carries a `booking_id` cross-reference, not booking fields.
      const apiData = response.data.booking;

      // Per the API's own contract, POST /bookings creates the booking as
      // PENDING_OWNER_APPROVAL and "payment is only allowed after owner
      // approval" — so no payment call happens here. The renter is charged
      // only once the owner approves (see approveOwnerBooking).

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
