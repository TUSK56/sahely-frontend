import { IoIosStar, IoIosStarOutline } from "react-icons/io";
import { RatingStars } from "@/src/components/ui/RatingStars";

interface PastBookingRatingProps {
  guestRating?: number;
  starsEarned?: number;
  showRateGuest?: boolean;
  onRateGuest?: () => void;
}

export function PastBookingRating({
  guestRating,
  starsEarned,
  showRateGuest,
  onRateGuest,
}: PastBookingRatingProps) {
  if (showRateGuest) {
    return (
      <div className="flex flex-col gap-1.5 pt-3 sm:pt-4 w-full">
        <button
          type="button"
          onClick={onRateGuest}
          className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#1B2A41] py-2.5 text-sm font-semibold text-white cursor-pointer hover:bg-[#243652] transition-colors"
        >
          <IoIosStarOutline className="w-4 h-4 text-[#C5A572]" />
          <span>Rate this guest</span>
        </button>

        <div className="w-full flex items-center justify-center gap-1 rounded-xl bg-[#F8F1E1] py-1.5 border border-gray-100">
          <IoIosStar className="w-3.5 h-3.5 text-[#C29D4C]" />
          <span className="text-[11px] font-semibold text-[#C29D4C]">
            Earn +3 Sahely Stars for rating
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between pt-3 sm:pt-4">
      <div className="flex items-center gap-1.5">
        <span className="text-xs font-semibold text-[#15803D]">You rated</span>
        <RatingStars rating={guestRating ?? 0} size={12} color="text-[#15803D]" />
      </div>
      {typeof starsEarned === "number" && (
        <span className="text-[11px] font-semibold text-[#15803D]">
          +{starsEarned} Stars earned
        </span>
      )}
    </div>
  );
}
