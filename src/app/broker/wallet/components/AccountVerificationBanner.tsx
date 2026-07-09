import { AlertTriangle, ChevronRight } from "lucide-react";

interface AccountVerificationBannerProps {
  onAddCard?: () => void;
}

export function AccountVerificationBanner({ onAddCard }: AccountVerificationBannerProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#FBF1E0] 
    border-l-3  border-[#E67E22] px-4 py-3.5 ">
      <div className="flex items-center gap-3 min-w-0">
        <AlertTriangle className="w-4 h-4 text-[#E67E22] shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#1F2937]">Account not verified</p>
          <p className="text-xs text-[#8A8D98]">Add your card to withdraw earnings</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onAddCard}
        className="flex items-center gap-1 text-sm font-semibold 
        text-[#B8935A]  shrink-0 cursor-pointer"
      >
        Add Card
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
