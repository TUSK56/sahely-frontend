import { Star } from "lucide-react";

interface PastBookingGuestProps {
  name: string;
  avatarUrl: string;
  statusNote: string;
  
}

export function PastBookingGuest({ name, avatarUrl, statusNote }: PastBookingGuestProps) {
  return (
    <div className="flex items-center gap-3">
      <img
        src={avatarUrl}
        alt={name}
        className="w-14 h-14 rounded-full object-cover shrink-0"
      />
      <div>
        <p className="text-sm font-semibold text-[#1B2A4E]">{name}</p>
        <p className="text-xs text-[#5E6470] flex items-center gap-1">
          <Star className="w-3 h-3 fill-[#6B7280] text-[#6B7280] " />
          {statusNote}
        </p>
      </div>
    </div>
  );
}
