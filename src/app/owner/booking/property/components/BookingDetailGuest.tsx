import { FaCheck } from "react-icons/fa6";
import { IoMdStar } from "react-icons/io";

interface BookingDetailGuestProps {
  name: string;
  avatarUrl: string;
  rating?: number;
  trips?: number;
  joinedYear?: number;
  email?: string;
  phone?: string;
}

export function BookingDetailGuest({
  name,
  avatarUrl,
  rating,
  trips,
  joinedYear,
  email,
  phone,
}: BookingDetailGuestProps) {
  const ratingMeta = [
    rating !== undefined ? `${rating}` : null,
    trips !== undefined ? `${trips} trips` : null,
    joinedYear !== undefined ? `joined ${joinedYear}` : null,
  ].filter(Boolean);
  const contactMeta = [email, phone].filter(Boolean).join(" · ");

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
            {ratingMeta.length > 0 && (
              <p className="text-xs text-[#9CA3AF]">
                <span className="flex items-center gap-1">
                  <IoMdStar size={12} className="text-[#9CA3AF]" />
                  {ratingMeta.join(" · ")}
                </span>
              </p>
            )}
            {contactMeta && (
              <p className="text-xs text-[#9CA3AF] mt-0.5">{contactMeta}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 rounded-md bg-[#ECFDF5]
        px-3 py-1.5 text-xs font-semibold text-[#15803D]">
          <span>ID</span>
        <FaCheck size={15} className="shrink-0 text-[#15803D]" />

        </div>
      </div>
    </div>
  );
}
