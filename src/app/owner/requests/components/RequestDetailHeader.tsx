"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

export function RequestDetailHeader() {
  const router = useRouter();

  return (
    <div className="flex items-center gap-3 mb-6">
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="Go back"
        className="flex h-8 w-8 items-center justify-center rounded-full text-[#1B2A41] hover:bg-gray-100 
        transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <h1 className="text-xl sm:text-2xl font-bold text-[#1B2A4E]">Booking Requests</h1>
    </div>
  );
}
