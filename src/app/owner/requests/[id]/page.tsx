"use client";

import { useParams, useRouter } from "next/navigation";

import Navbar from "@/src/components/shared/Navbar";
import { formatCurrency } from "@/src/lib/utils";
import { useOwnerRequestDetail } from "@/src/features/hooks/useOwnerRequestDetail";
import { useBookingPriceCalculation } from "@/src/features/hooks/useBookingPriceCalculation";
import {
  PENDING_OWNER_APPROVAL_STATUS,
  resolveBookingStatusBadge,
  BOOKING_STATUS_BADGE_STYLES,
} from "@/src/features/bookings/classifyBookings";
import { RequestDetailHeader } from "../components/RequestDetailHeader";
import { RequestDetailProfile } from "../components/RequestDetailProfile";
import { RequestDetailInfo } from "../components/RequestDetailInfo";
import { RequestGuestNote } from "../components/RequestGuestNote";
import { RequestHostReview } from "../components/RequestHostReview";
import { RequestDetailActions } from "../components/RequestDetailActions";

export default function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { request, isLoading, error, approve, reject } = useOwnerRequestDetail(id);
  // Single source of truth for Payout, matching the Order Summary flow
  // exactly (Backend POST /bookings/calculate → calculateBookingPrice →
  // parseBookingCalculation → useBookingPriceCalculation). request.payout
  // (booking.ownerPayout, from GET /bookings/pending-approval) is a
  // different endpoint's field and is never shown as the Payout value —
  // not even as a fallback — so this row never silently displays a number
  // from a different source than Order Summary.
  const {
    priceBreakdown,
    isLoading: isPriceLoading,
  } = useBookingPriceCalculation({
    propertyId: request?.propertyId,
    checkIn: request?.checkInDate,
    checkOut: request?.checkOutDate,
    guests: request?.numberOfGuests,
  });

  if (isLoading || error || !request) {
    return (
      <div className="min-h-screen flex bg-[#F5F0E8]">
        <main className="flex-1 flex flex-col min-w-0">
          <Navbar />
          <div className="flex flex-1 items-center justify-center text-sm text-[#5E6470]">
            {isLoading ? "Loading request..." : error || "Request not found."}
          </div>
        </main>
      </div>
    );
  }

  async function handleApprove() {
    const ok = await approve();
    if (ok) router.push("/owner/requests");
  }

  async function handleDecline() {
    const ok = await reject();
    if (ok) router.push("/owner/requests");
  }

  const infoRows = [
    { label: "Property", value: request.propertyName },
    { label: "Dates", value: request.dateRange },
    { label: "Guests", value: request.guestsBreakdown },
    ...(request.childrenAges ? [{ label: "Children ages", value: request.childrenAges }] : []),
    { label: "Order no.", value: request.orderNo },
{
  label: "Payout",
  value: (() => {
    if (isPriceLoading) return "Calculating…";
    if (!priceBreakdown) return "Unavailable";

    console.log("Price Breakdown:", priceBreakdown);

    return formatCurrency(priceBreakdown.ownerPayout);
  })(),
  bold: true,
},
  ];

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <RequestDetailHeader />

          <RequestDetailProfile
            name={request.guestName}
            avatarUrl={request.guestAvatar}
            rating={request.rating}
            staysCount={request.staysCount}
            reviewCount={request.reviewCount}
            idVerified={request.idVerified}
            renterId={request.renterId}
            requestId={request.id}
          />

          <RequestDetailInfo rows={infoRows} />

          {request.guestNote && <RequestGuestNote note={request.guestNote} />}

          {request.hostReview && (
            <RequestHostReview
              guestFirstName={request.guestName.split(" ")[0]}
              review={request.hostReview}
            />
          )}
        </div>

        {request.status === PENDING_OWNER_APPROVAL_STATUS ? (
          <RequestDetailActions onApprove={handleApprove} onDecline={handleDecline} />
        ) : (
          <div className="bg-[#F5F0E8] pb-5 flex justify-center">
            <span
              className={`rounded-full px-4 py-1.5 text-xs font-bold tracking-wide ${
                BOOKING_STATUS_BADGE_STYLES[resolveBookingStatusBadge(request.status)] ?? "bg-gray-100 text-[#5E6470]"
              }`}
            >
              {resolveBookingStatusBadge(request.status)}
            </span>
          </div>
        )}
      </main>
    </div>
  );
}
