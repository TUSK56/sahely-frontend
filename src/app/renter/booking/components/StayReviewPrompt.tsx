"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { RatingStars } from "@/src/components/ui/RatingStars";
import { useRouter } from "next/navigation";
import { getBookingReview, saveBookingReview } from "@/src/lib/api/bookingReviewsStore";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";

export function StayReviewPrompt({ propertyId }: { propertyId: string }) {
  const [rating, setRating] = useState(0);
  const [reviewedRating, setReviewedRating] = useState<number | null>(null);
  const router = useRouter();
  const { basePath } = useRoleBasePath();

  useEffect(() => {
    const loadReview = () => {
      const existing = getBookingReview(propertyId);
      setReviewedRating(existing?.rating ?? null);
    };
    loadReview();
    window.addEventListener("booking-review-updated", loadReview);
    return () => window.removeEventListener("booking-review-updated", loadReview);
  }, [propertyId]);

  if (reviewedRating !== null) {
    return (
      <>
        <div className="rounded-2xl border border-[#EDEBE6] shadow-sm p-6 flex flex-col items-center text-center gap-2">
          <h3 className="text-[#1A1A1A] font-bold text-base">Your Rating</h3>
          <RatingStars rating={reviewedRating} size={22} className="mt-1" />
          <button
            onClick={() => router.push(`${basePath}/booking/review?id=${propertyId}`)}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#EDEBE6] bg-white px-4 py-3 text-sm font-semibold text-[#1A1A1A] transition-colors hover:border-[#1B2A41] cursor-pointer"
          >
            Edit review
          </button>
        </div>

        <div className="mt-4 text-xs flex items-center gap-1.5 justify-center">
          <span className="text-[#5E6470]">
            Need help with this reservation?{" "}
            <span className="text-[#C9A04A] font-semibold cursor-pointer underline">
              Contact Support
            </span>
          </span>
        </div>
      </>
    );
  }

  return (
    <>
      <div className=" rounded-2xl border border-[#EDEBE6] shadow-sm p-6 flex flex-col items-center text-center gap-2">
        <h3 className="text-[#1A1A1A] font-bold text-base">How was your stay?</h3>
        <p className="text-xs text-[#5E6470] max-w-xs">
          Your feedback helps us improve the Sahely experience for everyone.
        </p>
        <RatingStars interactive rating={rating} onRate={setRating} size={22} className="mt-2" />

        <button
          onClick={() => router.push(`${basePath}/booking/review?id=${propertyId}&rating=${rating}`)}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#EDEBE6] bg-white px-4 py-3 text-sm font-semibold text-[#1A1A1A] transition-colors hover:border-[#1B2A41] cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#C9A04A]" />
          <span>Write a review · earn +5</span>
        </button>
      </div>

      <div className="mt-4 text-xs flex items-center gap-1.5 justify-center">
        <span className="text-[#5E6470]">
          Need help with this reservation?{" "}
          <span className="text-[#C9A04A] font-semibold cursor-pointer underline">
            Contact Support
          </span>
        </span>
      </div>
    </>
  );
}
