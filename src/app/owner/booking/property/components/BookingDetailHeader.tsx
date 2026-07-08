import { CiLocationOn } from "react-icons/ci";
import type { QuickFact } from "../data/types";

interface BookingDetailHeaderProps {
  propertyName: string;
  location: string;
  quickFacts: QuickFact[];
}


export function BookingDetailHeader({
  propertyName,
  location,
  quickFacts,
}: BookingDetailHeaderProps) {
  return (
    <div className="pt-4">
      <h2 className="text-xl font-bold text-[#1A1A1A]">{propertyName}</h2>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-[#5E6470]">
        <CiLocationOn size={13} className="text-[#5E6470]" />
        Hosted by · {location}
      </p>

    <div className="mt-4 flex flex-wrap items-center gap-2 max-w-xs">
  {quickFacts.map((fact) => (
    <div
      key={fact.label}
      className="inline-flex items-center rounded-full border
       border-gray-300  px-3 py-1 text-xs font-medium
        text-[#5E6470] transition-colors hover:border-[#D1D5DB]"
    >
      {fact.label}
    </div>
  ))}
</div>
    </div>
  );
}
