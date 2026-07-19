"use client";

import { ChevronLeft } from "lucide-react";

interface PayoutBankHeaderProps {
  onBack: () => void;
}

export default function PayoutBankHeader({ onBack }: PayoutBankHeaderProps) {
  return (
    <div className="flex items-center justify-start gap-2.5">
      <button
        onClick={onBack}
        aria-label="Go back"
        className="w-9 h-9 flex items-center justify-center rounded-md text-[#1B2A41]
       bg-white cursor-pointer transition-colors shrink-0"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <h1 className="text-2xl font-bold text-[#1B2A4E]">Payout Account</h1>
    </div>
  );
}
