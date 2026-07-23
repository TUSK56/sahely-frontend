import { FaCheck } from "react-icons/fa6";
import { IoMdStar } from "react-icons/io";

interface PastBookingDetailGuestProps {
  name: string;
  statusNote: string;
  staysCount?: number;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function PastBookingDetailGuest({
  name,
  statusNote,
  staysCount,
}: PastBookingDetailGuestProps) {
  return (
    <div className="mt-6">
      <h3 className="text-md font-bold text-[#1B2A4E]">Guest</h3>
      <div className="flex items-center justify-between rounded-2xl border border-[#EDEBE6] bg-white p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#C5A572] text-sm font-bold text-white">
            {getInitials(name)}
          </div>
          <div>
            <p className="text-sm font-semibold text-[#111827]">{name}</p>
            <span className="flex items-center gap-1 text-xs text-[#9CA3AF]">
              <IoMdStar size={12} className="text-[#C5A572]" />
              {statusNote}
              {staysCount !== undefined ? ` · ${staysCount} stays` : ""}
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
