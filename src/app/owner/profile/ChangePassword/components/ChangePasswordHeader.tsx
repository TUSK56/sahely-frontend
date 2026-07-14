"use client";

import { ChevronLeft } from "lucide-react";

interface ChangePasswordHeaderProps {
  onBack: () => void;
}

export default function ChangePasswordHeader({ onBack }: ChangePasswordHeaderProps) {
  return (
    <div className="flex items-center justify-center sm:justify-start gap-2">
      <button
        onClick={onBack}
        aria-label="Go back"
        className="w-9 h-9 flex items-center justify-center rounded-full text-[#1B2A41] hover:bg-black/5 cursor-pointer transition-colors shrink-0"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <h1 className="text-xl font-bold text-[#1B2A41]">
        Change Password
      </h1>
    </div>
  );
}
