import { formatCurrency } from "@/src/lib/utils";
import { RequesterInfo } from "./RequesterInfo";
import type { DeclinedRequest } from "../data/types";

interface DeclinedRequestCardProps {
  request: DeclinedRequest;
}

export function DeclinedRequestCard({ request }: DeclinedRequestCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-md p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <RequesterInfo
            name={request.guestName}
            avatarUrl={request.guestAvatar}
            rating={request.rating}
            verified={request.verified}
            subtitle={`${request.propertyName} · ${request.dateRange}`}

          />

        </div>
        <span className="shrink-0 text-white text-[10px] font-bold uppercase tracking-wide px-3 py-1.5 rounded-md bg-[#B91C1C]">
          Declined
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-3 text-xs">
        <span className="bg-[#F3F4F6] text-[#4B5563] font-medium px-3 py-1.5 rounded-md">
          {request.guestsInfo}
        </span>
        <span className="font-bold text-[#1A1A1A] bg-[#F3F4F6] px-3 py-1.5 rounded-md">
          {formatCurrency(request.price)}
        </span>
      </div>

      {/* <div className="mt-3 rounded-xl bg-[#FFDAD666] px-3 py-3 border border-[#BA1A1A1A]">
        <p className="text-xs font-semibold text-[#BA1A1A]">
          Reason: {request.reason}
        </p>
      </div> */}
    </div>
  );
}
