import type { ActiveQuickFact } from "../data/types";

interface ActiveBookingFactsProps {
  quickFacts: ActiveQuickFact[];
}

export function ActiveBookingFacts({ quickFacts }: ActiveBookingFactsProps) {
  return (
    <div className="pt-4 flex flex-wrap items-center gap-2 max-w-xs">
      {quickFacts.map((fact) => (
        <div
          key={fact.label}
          className="inline-flex items-center rounded-full border border-gray-300 px-3 py-1 text-xs font-medium text-[#5E6470] transition-colors hover:border-[#D1D5DB]"
        >
          {fact.label}
        </div>
      ))}
    </div>
  );
}
