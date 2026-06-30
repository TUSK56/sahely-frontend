"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { RatingStars } from "@/src/components/ui/RatingStars";
import { UserAvatar } from "@/src/components/shared/UserAvatar/UserAvatar";
import type { Review } from "@/src/types/property";

const INITIAL_COUNT = 2;

interface ReviewsListProps {
  reviews: Review[];
  totalReviews: number;
  rating: number;
  isLoading: boolean;
  onLoadMore: () => void;
}

export function ReviewsList({
  reviews,
  totalReviews,
  rating,
}: ReviewsListProps) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? reviews : reviews.slice(0, INITIAL_COUNT);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-[#1A1A1A]">Reviews</h2>
          <span className="flex items-center gap-1 rounded-full bg-[#FBF5EA] px-2.5 py-0.5 text-xs font-semibold text-[#1A1A1A]">
            <RatingStars rating={rating} size={11} />
            <span className="ml-0.5">{rating.toFixed(1)}</span>
            <span className="text-[#5E6470]">· {totalReviews}</span>
          </span>
        </div>
        {reviews.length > INITIAL_COUNT && (
          <button
            onClick={() => setShowAll((v) => !v)}
            className="flex items-center gap-0.5 text-xs font-semibold text-[#C9A04A] hover:text-[#b8935e] transition-colors"
          >
            {showAll ? "Show less" : "See All"}
            <ChevronDown
              size={13}
              className={`transition-transform duration-300 ${showAll ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>

      {/* Cards */}
      {reviews.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-400">
          No reviews yet. Be the first to stay here!
        </p>
      ) : (
        <div className="space-y-3">
          {visible.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm space-y-2">
      <div className="flex items-start gap-3">
        <UserAvatar
          name={review.author.name}
          avatarUrl={review.author.avatarUrl}
          size="md"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center  gap-2">
            <p className="text-sm font-semibold text-[#1A1A1A]">
              {review.author.name}
            </p>
          </div>
        <div className="flex items-center gap-2.5">
  <RatingStars rating={review.rating} size={9} />
  <span className="text-xs text-[#5E6470]">
    {review.date}
  </span>
</div>
        </div>
      </div>
      <p className="text-sm leading-relaxed text-[#5E6470]">{review.comment}</p>
    </div>
  );
}
