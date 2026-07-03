"use client";

import { ChevronLeft } from "lucide-react";

interface NotificationsHeaderProps {
  onBack: () => void;
}

export default function NotificationsHeader({ onBack }: NotificationsHeaderProps) {
  return (
 <div className="flex items-center justify-center sm:justify-start gap-2">
      <button
        onClick={onBack}
        aria-label="Go back"
        className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#EDEBE6] bg-white text-[#1B2A41] hover:bg-gray-50 cursor-pointer transition-colors shrink-0"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <h1 className="text-2xl font-bold text-[#1B2A41]">Notifications</h1>
    </div>
  );
}
