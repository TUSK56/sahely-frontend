"use client";

import { MapPin, Heart, Share2 } from "lucide-react";
import { IoStar } from "react-icons/io5";
import { AmenityBadge } from "@/src/components/ui/AmenityBadge";
import { cn } from "@/src/lib/utils";
import type { Property } from "@/src/types/property";
import { useWishlistToggle } from "@/src/features/hooks/useWishlistToggle";
import WishlistPickerPopup from "@/src/components/shared/WishlistPickerPopup";

interface PropertyHeaderProps {
  property: Property;
}

export function PropertyHeader({ property }: PropertyHeaderProps) {
  const { wishlisted: saved, showPicker, openPicker, closePicker } = useWishlistToggle(property.id);

  return (
    <div className="space-y-3">
      {/* Title + type badge + actions */}
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-2xl font-bold leading-tight text-[#1A1A1A]">
          {property.title}
        </h1>
        <div className="flex shrink-0 items-center gap-2">
          <button
            aria-label="Share property"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F0E8] shadow transition hover:bg-[#EDE8DE]"
          >
            <Share2 size={15} className="text-gray-700" />
          </button>
          <button
            aria-label={saved ? "Remove from saved" : "Save property"}
            onClick={(e) => { e.stopPropagation(); openPicker(); }}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F0E8] shadow transition hover:bg-[#EDE8DE]"
          >
            <Heart
              size={15}
              className={cn(
                "transition-colors cursor-pointer",
                saved ? "fill-red-600 text-red-700" : "text-gray-700"
              )}
            />
          </button>
        </div>
      </div>
      {showPicker && (
        <WishlistPickerPopup
          propertyId={property.id}
          propertyTitle={property.title}
          onClose={closePicker}
        />
      )}

      {/* Location */}
      {property.location && (
        <div className="flex items-center gap-1 text-sm text-[#5E6470]">
          <MapPin size={13} className="shrink-0 text-[#C5A572]" />
          {property.location.city}, {property.location.country}
        </div>
      )}

      {/* Rating + reviews + unit info */}
      <div className="flex flex-wrap items-center gap-x-1.5 text-sm">
        <IoStar size={13} color="#C9A04A" />
        <span className="font-semibold text-[#1A1A1A]">
          {(property.rating ?? 0).toFixed(1)}
        </span>
        <span className="text-[#5E6470]">|</span>
        <span className="text-[#5E6470]">({property.reviewCount ?? 0} reviews)</span>
        {property.unit && (
          <>
            <span className="text-[#5E6470] mx-1">
              Unit {property.unit}
            </span>
            {property.floorInfo && (
              <span className="text-[#5E6470]">• {property.floorInfo}</span>
            )}
          </>
        )}
      </div>

      {/* Amenity badges */}
      <div className="flex flex-wrap gap-2 pt-0.5 ">
        {(property.amenities ?? []).map((a) => (
          <AmenityBadge key={a.id} label={a.label} />
        ))}
      </div>
    </div>
  );
}
