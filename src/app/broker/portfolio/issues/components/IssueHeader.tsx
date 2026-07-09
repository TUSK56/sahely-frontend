"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

export function IssueHeader() {
  const router = useRouter();

  return (
    <div className="flex items-center gap-3 mb-5">
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="Go back"
        className="flex h-9 w-9 items-center justify-center rounded-xl 
        text-[#1B2A41] bg-white  cursor-pointer"
      >
        <ChevronLeft className="w-6 h-6 text-[#4B5563]" />
      </button>
      <h1 className="text-xl sm:text-2xl font-bold text-[#1B2A4E]">Listing Issue</h1>
    </div>
  );
}
