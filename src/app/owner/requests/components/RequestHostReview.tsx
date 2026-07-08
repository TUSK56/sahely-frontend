import { RatingStars } from "@/src/components/ui/RatingStars";
import type { HostReview } from "../data/types";

interface RequestHostReviewProps {
  guestFirstName: string;
  review: HostReview;
}

export function RequestHostReview({
  guestFirstName,
  review,
}: RequestHostReviewProps) {
  return (
    <div className="mt-6">
      <p className="text-xs font-bold uppercase tracking-wide text-[#45464E]">
        What hosts say about {guestFirstName}
      </p>
      <div className="mt-2 rounded-2xl border border-[#EDEBE6] bg-white p-4">
        <RatingStars rating={review.rating} size={14} className="text-[#785A00]" />
        <p className="mt-2 text-sm text-[#1A1A1A] max-w-sm">{review.text}</p>
        <div className="mt-3 flex items-center gap-2">
          <img
            src={review.authorAvatar}
            alt={review.authorName}
            className="h-6 w-6 rounded-full object-cover"
          />
          <span className="text-xs font-medium text-[#5E6470]">
            {review.authorName}
          </span>
        </div>
      </div>
    </div>
  );
}
