"use client";

import Link from "next/link";
import { formatCurrency } from "@/src/lib/utils";
import { RequesterInfo } from "./RequesterInfo";
import type { PendingRequest } from "../data/types";
import { CgUnavailable } from "react-icons/cg";

interface PendingRequestCardProps {
  request: PendingRequest;
  onApprove?: (id: string) => void;
  onDecline?: (id: string) => void;
  /** Set only when approving/declining THIS request failed — scoped to this card, never the whole list. */
  errorMessage?: string;
}

export function PendingRequestCard({
  request,
  onApprove,
  onDecline,
  errorMessage,
}: PendingRequestCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-md p-4 sm:p-5">
      <Link href={`/owner/requests/${request.id}`} className="block">
        <RequesterInfo
          name={request.guestName}
          avatarUrl={request.guestAvatar}
          rating={request.rating}
          verified={request.verified}
        />
     
        <p className="mt-1 text-xs text-[#5E6470]">
          {request.propertyName}
          {request.stays !== undefined ? ` · ${request.stays} stays` : ""}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-[#FBF9F8] text-[#4B5563] text-xs font-medium
             px-3 py-1.5 rounded-md border border-[#F3F4F6]">
              {request.dateRange}
            </span>
            <span className="bg-[#FBF9F8] text-[#4B5563] text-xs font-medium
             px-3 py-1.5 rounded-md border border-[#F3F4F6]">
              {request.guestsInfo}
            </span>
          </div>
    <span className="bg-[#FBF9F8]  text-xs font-bold
             px-3 py-1.5 rounded-md border border-[#F3F4F6]">
                          {formatCurrency(request.price)}
          </span>
        </div>

        {request.aiInsight && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#FCF4E4]
           px-3 py-2.5 border border-[#F2E2C2]">
            <div className="flex items-center gap-1 rounded-md bg-[#C29B4033] px-1.5 py-1.5">
✨
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#C29B40]">Sahely AI</p>
              <p className="text-xs text-[#5E6470] max-w-full sm:max-w-[220px]">
                {request.aiInsight}
              </p>
            </div>
          </div>
        )}
      </Link>

      <div className="flex items-center gap-2 sm:gap-3 pt-3 w-full sm:max-w-[300px]">
        <button
          type="button"
          onClick={() => onApprove?.(request.id)}
          className="flex-1 rounded-xl bg-[#166534] py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#14532D] cursor-pointer"
        >
          Approve
        </button>
        <button
          type="button"
          onClick={() => onDecline?.(request.id)}
          className="flex-1 rounded-xl border border-[#B91C1C] bg-white py-2.5 text-sm font-bold text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] cursor-pointer"
        >
          Decline
        </button>
        <button
          type="button"
          aria-label="View history"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#EDEBE6] text-[#5E6470] hover:bg-gray-50 cursor-pointer"
        >
          <CgUnavailable size={16} />
        </button>
      </div>

      {errorMessage && (
        <p className="pt-2 text-xs font-medium text-[#B91C1C]">{errorMessage}</p>
      )}

      {request.showHelperCaption && (
        <p className="pt-2 text-center text-[11px] text-[#9CA3AF]">
          Tap to see full renter/owner profile snapshot
        </p>
      )}
    </div>
  );
}
