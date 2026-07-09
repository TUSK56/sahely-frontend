import type { BrokerPropertyStatus } from "@/src/types/broker";

const STATUS_LABEL: Record<BrokerPropertyStatus, string> = {
  live: "Live",
  pending: "Pending ",
  issue: "Issue",
  cancelled: "Cancelled",
};

const STATUS_STYLES: Record<BrokerPropertyStatus, string> = {
  live: "bg-[#DCFCE7] text-[#166534]",
  pending: "bg-[#E66D09] text-white",
  issue: "bg-[#FEE2E2] text-[#991B1B]",
  cancelled: "bg-[#E4E2E2] text-[#45464E] ",
};

export function StatusBadge({ status }: { status: BrokerPropertyStatus }) {
  return (
    <span
      className={`shrink-0 text-[10px] font-semibold uppercase  px-3 py-1 rounded-full ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
