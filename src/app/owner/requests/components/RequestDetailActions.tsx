interface RequestDetailActionsProps {
  onDecline?: () => void;
  onApprove?: () => void;
}

export function RequestDetailActions({
  onDecline,
  onApprove,
}: RequestDetailActionsProps) {
  return (
<div className="bg-[#F5F0E8] pb-5">
  <div className="flex items-center gap-3 justify-center ">
    <button
      type="button"
      onClick={onDecline}
      className="rounded-xl border border-[#B91C1C] bg-white px-8 py-3 text-sm font-bold text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] cursor-pointer"
    >
      Decline
    </button>

    <button
      type="button"
      onClick={onApprove}
      className="rounded-xl bg-[#166534] px-8 py-3 text-sm font-bold text-white transition-colors hover:bg-[#14532D] cursor-pointer"
    >
      Approve Booking
    </button>
  </div>
</div>
  );
}
