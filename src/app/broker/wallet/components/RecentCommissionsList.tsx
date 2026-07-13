import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatShortDate } from "@/src/lib/utils";
import type { BrokerCommissionTransaction } from "@/src/types/broker";

// `status` is whatever the backend returns, including null — this only picks a badge
// color and never invents a text label (the raw value is rendered as-is below).
function statusStyle(status: string | null): string {
  const normalized = status?.toLowerCase();
  if (normalized === "paid") return "bg-[#DCFCE7] text-[#166534]";
  if (normalized === "pending") return "bg-[#FCEFD8] text-[#B8935A]";
  return "bg-[#F3F4F6] text-[#6B7280]";
}

function CommissionRow({ commission }: { commission: BrokerCommissionTransaction }) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-gray-50 last:border-0">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#1A1A1A] truncate">
          {commission.propertyName}
        </p>
        <p className="text-xs text-[#9CA3AF]">
          {formatShortDate(new Date(commission.date))}
        </p>
      </div>

      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className="text-sm font-bold text-[#1A1A1A]">
          +{commission.amount.toLocaleString()}
        </span>
        {commission.status && (
          <span
            className={`text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full ${statusStyle(commission.status)}`}
          >
            {commission.status}
          </span>
        )}
      </div>
    </div>
  );
}

interface RecentCommissionsListProps {
  commissions: BrokerCommissionTransaction[];
}

export function RecentCommissionsList({ commissions }: RecentCommissionsListProps) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] p-5">
      <h2 className="text-[#1A1A1A] font-bold text-base mb-1">Recent commissions</h2>

      {commissions.length === 0 ? (
        <p className="text-[#5E6470] text-sm py-8 text-center">No commissions yet.</p>
      ) : (
        <div className="flex flex-col">
          {commissions.map((commission) => (
            <CommissionRow key={commission.id} commission={commission} />
          ))}
        </div>
      )}

      <div className="flex justify-center pt-4">
        <Link
          href="/broker/wallet/walletHistory"
          className="flex items-center gap-1 text-sm font-semibold text-[#C5A358]  transition-opacity"
        >
          View Full History
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
