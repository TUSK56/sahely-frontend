import { BedDouble, Bath, Users, Home } from "lucide-react";

interface PropertyDetailsGridProps {
  bedrooms: number;
  bathrooms: number;
  guestCount: number;
  type: string;
}

export function PropertyDetailsGrid({
  bedrooms,
  bathrooms,
  guestCount,
  type,
}: PropertyDetailsGridProps) {
  const stats = [
    { icon: BedDouble, label: "Bedrooms", value: bedrooms },
    { icon: Bath, label: "Bathrooms", value: bathrooms },
    { icon: Users, label: "Guests", value: guestCount },
    { icon: Home, label: "Type", value: type },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5">
      <h3 className="text-[#1A1A1A] font-bold text-sm mb-3">Property Details</h3>
      <div className="grid grid-cols-2 gap-3">
        {stats.map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-xl bg-[#EFF4FF] px-4 py-3"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center  text-[#C9A04A]">
              <Icon className="w-6 h-6" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#1A1A1A] leading-none">{value}</p>
              <p className="text-xs text-[#5E6470] mt-0.5">{label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
