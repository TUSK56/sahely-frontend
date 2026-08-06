import type { ReactNode } from "react";
import {
  MapPin,

} from "lucide-react";
interface BookingCardProps {
  image: string;
  imageGrayscale?: boolean;
  propertyName: string;
  propertyInfo: string;
  location?: string;
  badgeLabel: string;
  badgeClassName: string;
  children: ReactNode;
}

export function BookingCard({
  image,
  imageGrayscale,
  propertyName,
    location,
  badgeLabel,
  badgeClassName,
  children,
}: BookingCardProps) {
  
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-[#EDEBE6] shadow-md">
      <div className="relative h-48 sm:h-56 w-full overflow-hidden">
        <img
          src={image}
          alt={propertyName}
          className={`w-full h-full object-cover ${
            imageGrayscale ? "grayscale" : ""
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-transparent" />
        <span
          className={`absolute top-4 right-4 text-white text-[10px] 
            font-bold uppercase tracking-wide px-3 py-2 rounded-md ${badgeClassName}`}
        >
          {badgeLabel}
        </span>
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <p className="text-base font-bold leading-tight drop-shadow">
            {propertyName}
          </p>
           {location && (
        <p className="text-[#5E6470] text-xs flex items-center gap-1 mb-1.5">
          <MapPin className="w-3 h-3 shrink-0" />
          {location}
        </p>
      )}
        </div>
      </div>

      <div className="p-4 sm:p-5">{children}</div>
    </div>
  );
}
