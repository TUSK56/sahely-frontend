import { ReactNode } from "react";
import { IoMdStar } from "react-icons/io";
import { BadgeCheck } from "lucide-react";
import { FaCheck } from "react-icons/fa6";

interface RequesterInfoProps {
  name: string;
  avatarUrl: string;
  rating: number;
  verified?: boolean;
  subtitle?: ReactNode;
}

export function RequesterInfo({
  name,
  avatarUrl,
  rating,
  verified,
  subtitle,
}: RequesterInfoProps) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <img
        src={avatarUrl || "/images/profileInfo.jpg"}
        alt={name}
        className="w-11 h-11 sm:w-13 sm:h-13 rounded-full object-cover shrink-0"
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = "/images/profileInfo.jpg";
        }}
      />
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <p className="text-sm font-semibold text-[#1B2A4E] break-words">{name}</p>
          <span className="flex items-center gap-0.5 text-xs text-[#EAB308]">
            <IoMdStar size={12} className="text-[#EAB308]" />
            {rating}
          </span>

          {verified && (
            <span className="flex items-center gap-1 rounded-md bg-[#F0FDF4] px-2 py-0.5
             text-[10px] font-semibold text-[#15803D] border border-[#DCFCE7]">
              ID
              <FaCheck size={12} className="text-[#15803D]" />
            </span>
          )}
        </div>

        {subtitle && (
          <p className="mt-1 text-xs text-[#5E6470] break-words">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
