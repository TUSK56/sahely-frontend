import { formatCurrency } from "@/src/lib/utils";
import { RequesterInfo } from "./RequesterInfo";
import type { ApprovedRequest } from "../data/types";

const BADGE_STYLES: Record<ApprovedRequest["statusBadge"], string> = {
  Active: "bg-[#166534]",
  Upcoming: "bg-[#1B2A41]",
  Done: "bg-[#374151]",
};

interface ApprovedRequestCardProps {
  request: ApprovedRequest;
}

export function ApprovedRequestCard({ request }: ApprovedRequestCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-md p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <RequesterInfo
          name={request.guestName}
          avatarUrl={request.guestAvatar}
          rating={request.rating}
          verified={request.verified}
          subtitle={`${request.propertyName} · ${request.dateRange}`}
        />
        <span
          className={`shrink-0 text-white text-[10px] font-bold uppercase tracking-wide px-3 py-1.5 rounded-full ${
            BADGE_STYLES[request.statusBadge]
          }`}
        >
          {request.statusBadge}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-3 text-xs">
        <span className="bg-[#F3F4F6] text-[#4B5563] font-medium px-3 py-1.5 rounded-full">
          {request.guestsInfo}
        </span>
        <span className="bg-[#F3F4F6] text-black font-semibold px-3 py-1.5 rounded-full">
          {formatCurrency(request.price)}
        </span>
        <span className="bg-[#F3F4F6] text-[#4B5563] font-medium px-3 py-1.5 rounded-full">
          {request.statusNote}</span>
      </div>
    </div>
  );
}
