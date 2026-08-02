"use client";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import { BookingGallery } from "@/src/app/renter/booking/components/BookingGallery";
import { UserAvatar } from "@/src/components/shared/UserAvatar/UserAvatar";
import { RatingStars } from "@/src/components/ui/RatingStars";
import { formatCurrency } from "@/src/lib/utils";
import { RequestDetailInfo } from "../../components/RequestDetailInfo";
import { useOwnerRequestDetail } from "@/src/features/hooks/useOwnerRequestDetail";
import { useRenterPublicProfile } from "@/src/features/hooks/useRenterPublicProfile";
import { useReviews } from "@/src/features/hooks/useReviews";
import { useBookingPriceCalculation } from "@/src/features/hooks/useBookingPriceCalculation";
import {
  resolveBookingStatusBadge,
  BOOKING_STATUS_BADGE_STYLES,
} from "@/src/features/bookings/classifyBookings";
import { AiOutlineInfoCircle } from "react-icons/ai";
export default function RenterProfilePage() {
  const { id: renterId } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const requestId = searchParams.get("requestId") ?? undefined;
  const router = useRouter();

  const { request, isLoading: isRequestLoading, error: requestError } = useOwnerRequestDetail(requestId);
  const { profile, isLoading: isProfileLoading } = useRenterPublicProfile(renterId);
  const { reviewsAboutMe, isLoading: isReviewsLoading } = useReviews(renterId);
  const {
    priceBreakdown,
    isLoading: isPriceLoading,
    error: priceError,
  } = useBookingPriceCalculation({
    propertyId: request?.propertyId,
    checkIn: request?.checkInDate,
    checkOut: request?.checkOutDate,
    guests: request?.numberOfGuests,
  });

  const isLoading = isRequestLoading || isProfileLoading || isReviewsLoading;

  if (isLoading || requestError || !request) {
    return (
      <div className="min-h-screen flex bg-[#F5F0E8]">
        <main className="flex-1 flex flex-col min-w-0">
          <Navbar />
          <div className="flex flex-1 items-center justify-center text-sm text-[#5E6470]">
            {isLoading ? "Loading profile..." : requestError || "Request not found."}
          </div>
        </main>
      </div>
    );
  }

  const displayName = request.guestName || [profile?.firstName, profile?.lastName].filter(Boolean).join(" ").trim();
  const avatarUrl = request.guestAvatar || profile?.avatarUrl || "";
  const averageRating =
    reviewsAboutMe.length > 0
      ? reviewsAboutMe.reduce((sum, r) => sum + r.rating, 0) / reviewsAboutMe.length
      : undefined;

  const statusBadge = resolveBookingStatusBadge(request.status);
  const statusBadgeStyle = BOOKING_STATUS_BADGE_STYLES[statusBadge] ?? "bg-gray-100 text-[#5E6470]";

  const infoRows = [
    { label: "Check-in", value: request.checkIn },
    { label: "Check-out", value: request.checkOut },
    { label: "Nights", value: `${request.nights}` },
    { label: "Guests", value: request.guestsBreakdown },
  ];

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full mx-auto w-full">
  <div className="relative">
    <button
      type="button"
      onClick={() => router.back()}
      aria-label="Go back"
      className="absolute top-4 left-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-md text-[#1B2A41] hover:bg-white transition-colors cursor-pointer"
    >
      <ChevronLeft className="w-5 h-5" />
    </button>

    <BookingGallery
      title={request.propertyName}
      location={request.location}
      images={request.images}
      checkInLabel={request.checkIn}
      checkOutLabel={request.checkOut}
      propertyId={request.propertyId}
    />
  </div>

          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[#EDEBE6] bg-white p-4">
            <UserAvatar name={displayName || "Renter"} avatarUrl={avatarUrl} size="lg" className="h-14 w-14 text-lg" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-[#1A1A1A] truncate">{displayName || "Renter"}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#5E6470]">
                <span>{request.guestsBreakdown}</span>
                {averageRating !== undefined && (
                  <>
                    <span>•</span>
                    <RatingStars rating={averageRating} size={12} />
                    <span>{averageRating.toFixed(1)}</span>
                  </>
                )}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold tracking-wide ${statusBadgeStyle}`}
            >
              {statusBadge}
            </span>
          </div>

          <RequestDetailInfo rows={infoRows} />

       
          <div className="mt-6 flex flex-col gap-2 bg-[#FAFAF8] rounded-xl border border-[#EDEBE6] px-4 py-3">
            {isPriceLoading && (
              <p className="px-2 py-2 text-xs text-[#5E6470]">Loading price breakdown…</p>
            )}
            {priceError && !isPriceLoading && (
              <p className="px-2 py-2 text-xs text-red-500">Could not load price breakdown: {priceError}</p>
            )}
            {priceBreakdown && !isPriceLoading && (
              <>
                <div className="flex items-center justify-between text-sm py-2 px-2">
                  <span className="text-[#374151] font-normal">
                    {formatCurrency(priceBreakdown.pricePerNight)} × {priceBreakdown.nights}
                  </span>
                  <span className="text-[#374151] font-normal">{formatCurrency(priceBreakdown.baseAmount)}</span>
                </div>
                <div className="border-t border-[#EDEBE6]" />
                <div className="flex items-center justify-between text-sm py-2 px-2">
                  <span className="text-[#374151] font-normal">VAT</span>
                  <span className="text-[#374151] font-normal">{formatCurrency(priceBreakdown.vat)}</span>
                </div>
                {priceBreakdown.securityDeposit > 0 && (
                  <>
                    <div className="border-t border-[#EDEBE6]" />
                    <div className="flex items-center justify-between text-sm py-2 px-2">
                      <span className="text-[#374151] font-normal">Security Deposit</span>
                      <span className="text-[#374151] font-normal">
                        {formatCurrency(priceBreakdown.securityDeposit)}
                      </span>
                    </div>
                  </>
                )}
              </>
            )}
            <div className="border-t border-[#EDEBE6] flex items-center justify-between px-2 py-3">
              <span className="text-[#1B2A4E] font-semibold text-sm">Your payout</span>
              <span className="text-[#065F46] font-bold text-sm">
                {priceBreakdown
                  ? formatCurrency(priceBreakdown.ownerPayout)
                  : isPriceLoading
                  ? "Calculating…"
                  : "Unavailable"}
              </span>
            </div>
          </div>

          {request.payoutExpectedDate && (
           <div className="mt-4 flex items-start gap-1.5 rounded-xl border border-[#C5A572] px-5 py-4 text-sm 
           text-[#C5A572]">
  <AiOutlineInfoCircle className="mt-0.5 h-5 w-5 shrink-0" />
  <p>
    Payout released 24h after check-in — expected {request.payoutExpectedDate}
  </p>
</div>
          )}

          {reviewsAboutMe.length > 0 && (
            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-wide text-[#45464E]">
                Reviews from other hosts
              </p>
              <div className="mt-2 flex flex-col gap-3">
                {reviewsAboutMe.map((review) => {
                  const authorName =
                    [review.reviewer?.firstName, review.reviewer?.lastName].filter(Boolean).join(" ") || "Host";
                  return (
                    <div key={review.id} className="rounded-2xl border border-[#EDEBE6] bg-white p-4">
                      <RatingStars rating={review.rating} size={14} className="text-[#785A00]" />
                      {review.comment && (
                        <p className="mt-2 text-sm text-[#1A1A1A] max-w-sm">{review.comment}</p>
                      )}
                      <div className="mt-3 flex items-center gap-2">
                        <UserAvatar name={authorName} avatarUrl={review.reviewer?.avatarUrl} size="sm" />
                        <span className="text-xs font-medium text-[#5E6470]">{authorName}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
