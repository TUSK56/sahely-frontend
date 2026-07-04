"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import { BookingHeaderTabs } from "../components/BookingHeaderTabs";
import { PastStayCard } from "../components/PastStayCard";
import { StayReviewPrompt } from "../components/StayReviewPrompt";
import { MOCK_PAST_STAYS } from "../data/pastStays";

function PastBookingsContent() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id");
  const initialIndex = Math.max(
    0,
    MOCK_PAST_STAYS.findIndex((s) => s.id === requestedId)
  );
  const [index, setIndex] = useState(initialIndex);
  const stay = MOCK_PAST_STAYS[index];

  return (
    <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
      <Navbar />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
        <BookingHeaderTabs activeTabLabel="Past" />

        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-[#5E6470]">
            Showing {index + 1} of {MOCK_PAST_STAYS.length} past stays
          </p>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
              aria-label="Previous stay"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#EDEBE6] text-[#5E6470] transition-colors hover:border-[#1B2A41] hover:text-[#1B2A41] disabled:opacity-40 disabled:cursor-default cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            {MOCK_PAST_STAYS.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setIndex(i)}
                aria-label={`Go to stay ${i + 1}`}
                className={`h-7 w-7 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  i === index ? "bg-[#1B2A41] text-white" : "text-[#5E6470] hover:bg-white"
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setIndex((i) => Math.min(MOCK_PAST_STAYS.length - 1, i + 1))}
              disabled={index === MOCK_PAST_STAYS.length - 1}
              aria-label="Next stay"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#EDEBE6] text-[#5E6470] transition-colors hover:border-[#1B2A41] hover:text-[#1B2A41] disabled:opacity-40 disabled:cursor-default cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <PastStayCard stay={stay} />
          <StayReviewPrompt key={stay.id} propertyId={stay.id} />
        </div>
      </div>
    </main>
  );
}

export default function PastBookingsPage() {
  return (
    <Suspense fallback={null}>
      <PastBookingsContent />
    </Suspense>
  );
}
