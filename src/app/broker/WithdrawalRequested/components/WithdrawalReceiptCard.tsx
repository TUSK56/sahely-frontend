import type { BrokerWithdrawalRequest } from "@/src/types/broker";

interface WithdrawalReceiptCardProps {
  request: BrokerWithdrawalRequest;
}

function formatRequestedAt(iso: string): string {
  const date = new Date(iso);
  const day = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  return `${day}, ${time}`;
}

function formatEstimatedArrival(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const ROW_CLASS = "flex justify-between items-center py-3.5 border-b border-[#EDE8E0]/60";

export function WithdrawalReceiptCard({ request }: WithdrawalReceiptCardProps) {
  return (
    <div className="bg-white border border-[#EDE8E0] rounded-2xl p-6 shadow-sm w-full">
      <div className={ROW_CLASS}>
        <span className="text-[#9AA1AC] text-sm font-medium">Amount</span>
        <span className="text-[#1B2A4E] text-sm font-bold">
          {request.currency} {request.amount.toLocaleString()}
        </span>
      </div>
      <div className={ROW_CLASS}>
        <span className="text-[#9AA1AC] text-sm font-medium">To</span>
        <span className="text-[#1B2A41] text-sm font-semibold">
          {request.bankName} {request.maskedAccountNumber}
        </span>
      </div>
      <div className={ROW_CLASS}>
        <span className="text-[#9AA1AC] text-sm font-medium">Reference</span>
        <span className="text-[#1B2A41] text-sm font-semibold">{request.referenceNumber}</span>
      </div>
      <div className={ROW_CLASS}>
        <span className="text-[#9AA1AC] text-sm font-medium">Requested</span>
        <span className="text-[#1B2A41] text-sm font-semibold">
          {formatRequestedAt(request.requestedAt)}
        </span>
      </div>
      <div className="flex justify-between items-center py-3.5">
        <span className="text-[#9AA1AC] text-sm font-medium">Est. arrival</span>
        <span className="text-[#059669] text-sm font-semibold">
          {formatEstimatedArrival(request.estimatedArrival)}
        </span>
      </div>
    </div>
  );
}
