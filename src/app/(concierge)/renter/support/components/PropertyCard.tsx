"use client";

import { Bed } from "lucide-react";

export interface PropertyDetails {
  id: string;
  title: string;
  image: string;
  beds: number;
  privacy: string;
  price: number;
  currency: string;
}

interface PropertyCardProps {
  property: PropertyDetails;
  onCheckDates?: (id: string) => void;
  onDetails?: (id: string) => void;
}

export default function PropertyCard({
  property,
  onCheckDates,
  onDetails,
}: PropertyCardProps) {
  return (
    <div className="w-[320px] sm:w-[350px] bg-white rounded-3xl overflow-hidden border border-[#EDEBE6] shadow-sm hover:shadow-md transition-all duration-300 mt-2">
      {/* Property Image & Overlay */}
      <div className="relative h-44 w-full bg-[#1B2A41]/10">
        <img
          src={property.image}
          alt={property.title}
          className="w-full h-full object-cover"
        />
        {/* Dark gradient overlay on bottom of image */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

        {/* Featured Badge */}
        <span className="absolute top-3.5 left-3.5 bg-[#C5A572] text-white text-[9.5px] font-extrabold uppercase px-2.5 py-1 rounded-md tracking-wider leading-none shadow-sm shadow-black/10">
          Featured
        </span>

        {/* Property Name overlay */}
        <h4 className="absolute bottom-3 left-4 right-4 text-[15px] font-bold text-white leading-tight font-serif">
          {property.title}
        </h4>
      </div>

      {/* Property Details */}
      <div className="p-4 flex flex-col gap-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#5E6470] tracking-wide">
          <span className="flex items-center gap-1 shrink-0">
            <Bed className="w-3.5 h-3.5 text-[#9AA1AC]" />
            {property.beds} Beds
          </span>
          <span className="text-gray-300">•</span>
          <span className="shrink-0">{property.privacy}</span>
          <span className="text-gray-300">•</span>
          <span className="shrink-0">
            <span className="text-[#C5A572] font-bold">
              {property.currency}{property.price.toLocaleString()}
            </span>
            <span className="text-[10px] font-medium text-[#9AA1AC]"> / night</span>
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => onCheckDates?.(property.id)}
            className="flex-1 py-2.5 rounded-xl bg-[#C5A572] hover:bg-[#b59562] text-[#1B2A41] text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-[0.98]"
          >
            Check Dates
          </button>
          <button
            onClick={() => onDetails?.(property.id)}
            className="flex-1 py-2.5 rounded-xl border border-[#EDEBE6] hover:bg-gray-50 text-[#1B2A41] text-xs font-bold transition-all cursor-pointer active:scale-[0.98]"
          >
            Details
          </button>
        </div>
      </div>
    </div>
  );
}
