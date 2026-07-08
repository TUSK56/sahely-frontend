"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

const FILTER_TABS = [
  { label: "Pending", href: "/owner/requests" },
  { label: "Approved", href: "/owner/requests/approved" },
  { label: "Declined", href: "/owner/requests/declined" },
] as const;

interface RequestsHeaderProps {
  activeTabLabel: (typeof FILTER_TABS)[number]["label"];
}

export function RequestsHeader({ activeTabLabel }: RequestsHeaderProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-3 mb-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#1B2A41] hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl sm:text-2xl font-bold text-[#1B2A4E]">Requests</h1>
      </div>

      <div className="flex items-center justify-center flex-wrap gap-2 sm:gap-3.5">
        {FILTER_TABS.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            className={`shrink-0 px-4 sm:px-7 py-2 rounded-full text-sm font-medium transition-all ${
              tab.label === activeTabLabel
                ? "bg-[#1B2A41] text-white shadow-sm"
                : " text-[#1B2A4E] border border-[#1B2A4E] hover:border-[#1B2A41] hover:text-[#1B2A41]"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
