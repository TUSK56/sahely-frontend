import { FaCheck } from "react-icons/fa6";
import { IoMdStar } from "react-icons/io";

interface ActiveBookingGuestProps {
  name: string;
  avatarUrl: string;
  rating?: number;
  statusNote: string;
}

export function ActiveBookingGuest({
  name,
  avatarUrl,
  rating,
  statusNote,
}: ActiveBookingGuestProps) {
  return (
    <div className="mt-6">
      <h3 className="text-md font-bold text-[#1B2A4E]">Guest</h3>
      <div className="flex items-center justify-between rounded-2xl border border-[#EDEBE6] bg-white p-4">
        <div className="flex items-center gap-3">
          <img
            src={avatarUrl}
            alt={name}
            className="h-12 w-12 shrink-0 rounded-full object-cover"
          />
          <div>
            <p className="text-sm font-semibold text-[#1B2A4E]">{name}</p>
            <span className="flex items-center gap-1 text-xs text-[#9CA3AF]">
              {rating !== undefined ? (
                <>
                  <IoMdStar size={12} className="text-[#9CA3AF]" />
                  {rating} · {statusNote}
                </>
              ) : (
                statusNote
              )}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 rounded-md bg-[#ECFDF5] px-3 py-1.5 text-xs font-semibold text-[#15803D]">
          <span>ID</span>
          <FaCheck size={15} className="shrink-0 text-[#15803D]" />
        </div>
      </div>
    </div>
  );
}
