import { IoIosStarOutline, IoIosStar } from "react-icons/io";
import { FiAlertTriangle } from "react-icons/fi";
import { BsUnlock } from "react-icons/bs";

interface ActiveBookingDetailActionsProps {
  onKeyLock?: () => void;
  onSos?: () => void;
  showRateGuest?: boolean;
  onRateGuest?: () => void;
}

export function ActiveBookingDetailActions({
  onKeyLock,
  onSos,
  showRateGuest,
  onRateGuest,
}: ActiveBookingDetailActionsProps) {
  return (
    <div className="flex flex-col gap-3 pt-3 sm:pt-4 ">
      <div className="flex items-center gap-3 w-full">
        <button
          type="button"
          onClick={onKeyLock}
          className="flex-1 flex items-center justify-center gap-2 rounded-xl
           bg-[#C5A572] px-6 py-2.5 text-sm font-bold text-black
            transition-colors hover:bg-[#B8935A] cursor-pointer"
        >
          <BsUnlock className="w-4 h-4" />
          Key Lock
        </button>
        <button
          type="button"
          onClick={onSos}
          className="flex-1 flex items-center justify-center gap-2
          rounded-xl bg-[#B91C1C] px-6 py-2.5 text-sm font-bold
           text-white transition-colors hover:bg-[#C11F1F] cursor-pointer"
        >
          <FiAlertTriangle className="w-4 h-4" />
          SOS
        </button>
      </div>

      {showRateGuest && (
        <div className="flex flex-col gap-1.5 w-full">
          <button
            type="button"
            onClick={onRateGuest}
            className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#1B2A41] py-2.5 text-sm font-semibold text-white cursor-pointer hover:bg-[#243652] transition-colors"
          >
            <IoIosStarOutline className="w-4 h-4 fill-[#C6A653] text-[#C6A653]" />
            <span>Rate this guest</span>
          </button>

          <div className="w-full flex items-center justify-center gap-1
           rounded-xl
           bg-[#F8F1E1] py-1.5 border border-gray-100">
            <IoIosStar className="w-3.5 h-3.5 fill-[#C6A653] text-[#C6A653]" />
            <span className="text-[11px] font-semibold text-[#C6A653]">
              Earn +3 Sahely Stars for rating
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
