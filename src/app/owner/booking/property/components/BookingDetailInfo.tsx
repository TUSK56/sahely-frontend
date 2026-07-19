import { formatCurrency } from "@/src/lib/utils";

interface BookingDetailInfoProps {
  orderNo: string;
  checkIn: string;
  checkOut: string;
  guestsBreakdown: string;
  payout: number;
  totalCharged?: number;
}

function InfoRow({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-2.5 text-sm">
      <span className="text-[#9CA3AF] font-medium">{label}</span>
     <span
  className={`font-semibold text-[14px]  tracking-[0] ${
    bold ? "text-[#2D6A4F] " : "text-[#1A1A1A] "
  }`}
>
  {value}
</span>
    </div>
  );
}

export function BookingDetailInfo({
  orderNo,
  checkIn,
  checkOut,
  guestsBreakdown,
  payout,
  totalCharged,
}: BookingDetailInfoProps) {
  return (
    <div className="mt-4">
      <h3 className="text-md font-bold text-[#1B2A4E] py-2.5">Booking details</h3>
      <div className=" rounded-2xl border border-[#EDEBE6] bg-white px-4 ">
        <InfoRow label="Order no." value={orderNo} />
        <InfoRow label="Check-in" value={checkIn} />
        <InfoRow label="Check-out" value={checkOut} />
        <InfoRow label="Guests" value={guestsBreakdown} />
        {totalCharged !== undefined && (
          <InfoRow label="Total charged" value={formatCurrency(totalCharged)} />
        )}
        <InfoRow label="Payout" value={formatCurrency(payout)} bold />
      </div>
    </div>
  );
}
