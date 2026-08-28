interface RequestDetailActionsProps {
  onDecline?: () => void;
  onApprove?: () => void;
}

export function RequestDetailActions({
  onDecline,
  onApprove,
}: RequestDetailActionsProps) {
  return (
<div className="bg-[#F5F0E8] pb-5 px-4">
  <div className="flex items-center gap-3 justify-center max-w-md mx-auto">
    <button
      type="button"
      onClick={onDecline}
      className="flex-1 sm:flex-initial sm:px-8 py-3 rounded-xl border border-[#B91C1C] bg-white text-sm font-bold text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] cursor-pointer text-center"
    >
      Decline
    </button>

    <button
      type="button"
      onClick={onApprove}
      className="flex-1 sm:flex-initial sm:px-8 py-3 rounded-xl bg-[#166534] text-sm font-bold text-white transition-colors hover:bg-[#14532D] cursor-pointer text-center"
    >
      Approve Booking
    </button>
  </div>
</div>
  );
}
