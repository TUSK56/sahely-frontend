import Link from "next/link";
import { FaCheckCircle } from "react-icons/fa";
import { IoMdStar } from "react-icons/io";

interface RequestDetailProfileProps {
  name: string;
  avatarUrl: string;
  rating?: number;
  staysCount?: number;
  reviewCount?: number;
  idVerified: boolean;
  // The renter's real user id (from booking.renterId / booking.renter.id) —
  // undefined when the backend didn't provide one for this booking, in
  // which case the button below stays disabled rather than linking nowhere.
  renterId?: string;
  requestId: string;
}

export function RequestDetailProfile({
  name,
  avatarUrl,
  rating,
  staysCount,
  reviewCount,
  idVerified,
  renterId,
  requestId,
}: RequestDetailProfileProps) {
  const summaryParts = [
    rating !== undefined ? `${rating}` : null,
    staysCount !== undefined ? `${staysCount} stays` : null,
    reviewCount !== undefined ? `${reviewCount} reviews` : null,
  ].filter(Boolean);

  return (
    <div className="flex flex-col items-center rounded-2xl border border-[#EDEBE6] bg-white p-5 text-center">
      <img
        src={avatarUrl}
        alt={name}
        className="h-20 w-20 rounded-full object-cover"
      />
      <p className="mt-3 text-base font-bold text-[#1A1A1A]">{name}</p>
      {summaryParts.length > 0 && (
        <p className="mt-1 flex items-center gap-1 text-xs text-[#5E6470]">
          <IoMdStar size={22} className="text-[#C5A572]" />
          {summaryParts.join(" · ")}
        </p>
      )}

      {idVerified && (
        <span className="mt-3 flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1.5 text-xs font-semibold text-[#15803D]">
          <FaCheckCircle size={14} />
          ID Verified
        </span>
      )}

      {renterId ? (
        <Link
          href={`/owner/requests/renter/${renterId}?requestId=${requestId}`}
          className="mt-4 block w-full rounded-xl border border-[#EDEBE6] bg-white py-2.5 text-center text-sm font-semibold text-[#1A1A1A] transition-colors hover:border-[#1B2A41] cursor-pointer"
        >
          View full profile &amp; reviews
        </Link>
      ) : (
        <button
          type="button"
          disabled
          title="This renter's profile isn't available yet"
          className="mt-4 w-full rounded-xl border border-[#EDEBE6] bg-white py-2.5 text-sm font-semibold text-[#9CA3AF] cursor-not-allowed"
        >
          View full profile &amp; reviews
        </button>
      )}
    </div>
  );
}
