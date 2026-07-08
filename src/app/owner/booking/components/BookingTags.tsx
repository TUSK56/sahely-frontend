import { formatCurrency } from "@/src/lib/utils";

interface BookingTagsProps {
  dateRange: string;
  guestsInfo: string;
  price: number;
}

export function BookingTags({ dateRange, guestsInfo, price }: BookingTagsProps) {
  return (
    <div className="flex items-center justify-between pt-3 sm:pt-4">
      <div className="flex items-center gap-2">
        <span className="bg-[#F3F4F6] text-[#4B5563] text-xs 
        font-medium px-3 py-1.5 rounded-md">
          {dateRange}
        </span>
        <span className="bg-[#F3F4F6] text-[#4B5563] text-xs 
        font-medium px-3 py-1.5 rounded-md">
          {guestsInfo}
        </span>
      <span className="bg-[#F3F4F6] text-[#4B5563] text-xs 
        font-medium px-3 py-1.5 rounded-md">
        {formatCurrency(price)}
      </span>
      </div>
      
    </div>
  );
}
