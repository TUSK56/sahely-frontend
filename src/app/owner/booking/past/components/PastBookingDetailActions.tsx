import { IoIosStarOutline, IoIosStar } from "react-icons/io";
import { RatingStars } from "@/src/components/ui/RatingStars";

interface PastBookingDetailActionsProps {
  guestRating?: number;
  starsEarned?: number;
  showRateGuest?: boolean;
  onReportDamage?: () => void;
  onRateGuest?: () => void;
}

export function PastBookingDetailActions({
  guestRating,
  starsEarned,
  showRateGuest,
  onReportDamage,
  onRateGuest,
}: PastBookingDetailActionsProps) {
  return (
    <div className="mt-6 flex flex-col gap-3">
      <button
        type="button"
        onClick={onReportDamage}
        className="w-full rounded-xl border border-[#A33B3B] bg-transparent
         py-3 text-sm font-bold text-[#A33B3B] transition-colors hover:bg-[#DC2626]/5 cursor-pointer"
      >
        Report damage · photos + receipt
      </button>

      {showRateGuest ? (
        <>
          <button
            type="button"
            onClick={onRateGuest}
            className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#1B2A41] py-3 text-sm font-semibold text-white cursor-pointer hover:bg-[#243652] transition-colors"
          >
            <IoIosStarOutline className="w-4 h-4 text-[#C5A572]" />
            <span>Rate this guest</span>
          </button>

          <div className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#FDF6E3] py-2">
            <IoIosStar className="w-3.5 h-3.5 text-[#C5A572]" />
            <span className="text-xs font-semibold text-[#C5A572]">
              Earn +{starsEarned ?? 3} Sahel Stars for rating
            </span>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-[#EDEBE6] bg-white px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-[#15803D]">You rated</span>
            <RatingStars rating={guestRating ?? 0} size={12} color="text-[#15803D]" />
          </div>
          {typeof starsEarned === "number" && (
            <span className="text-[13px] font-semibold text-[#5E6470]">
              +{starsEarned} Stars earned
            </span>
          )}
        </div>
      )}
    </div>
  );
}
