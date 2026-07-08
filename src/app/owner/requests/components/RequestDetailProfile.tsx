import { FaCheckCircle } from "react-icons/fa";
import { IoMdStar } from "react-icons/io";

interface RequestDetailProfileProps {
  name: string;
  avatarUrl: string;
  rating: number;
  staysCount: number;
  reviewCount: number;
  idVerified: boolean;
}

export function RequestDetailProfile({
  name,
  avatarUrl,
  rating,
  staysCount,
  reviewCount,
  idVerified,
}: RequestDetailProfileProps) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-[#EDEBE6] bg-white p-5 text-center">
      <img
        src={avatarUrl}
        alt={name}
        className="h-20 w-20 rounded-full object-cover"
      />
      <p className="mt-3 text-base font-bold text-[#1A1A1A]">{name}</p>
      <p className="mt-1 flex items-center gap-1 text-xs text-[#5E6470]">
        <IoMdStar size={22} className="text-[#C5A572]" />
        {rating} · {staysCount} stays · {reviewCount} reviews
      </p>

      {idVerified && (
        <span className="mt-3 flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1.5 text-xs font-semibold text-[#15803D]">
          <FaCheckCircle size={14} />
          ID Verified
        </span>
      )}

      <button
        type="button"
        className="mt-4 w-full rounded-xl border border-[#EDEBE6] bg-white py-2.5 text-sm font-semibold text-[#1A1A1A] transition-colors hover:border-[#1B2A41] cursor-pointer"
      >
        View full profile &amp; reviews
      </button>
    </div>
  );
}
