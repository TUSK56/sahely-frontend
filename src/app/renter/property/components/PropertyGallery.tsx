"use client";

import Image from "next/image";
import { Heart } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useWishlistToggle } from "@/src/features/hooks/useWishlistToggle";
import WishlistPickerPopup from "@/src/components/shared/WishlistPickerPopup";

interface PropertyGalleryProps {
  title: string;
  imageUrl: string;
  propertyId?: string | number;
}

export function PropertyGallery({ title, imageUrl, propertyId }: PropertyGalleryProps) {
  const { wishlisted: saved, showPicker, openPicker, closePicker } = useWishlistToggle(propertyId ?? "");

  const handleHeartClick = () => {
    if (propertyId) {
      openPicker();
    }
  };

  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-gray-100 bg-[#F5F0E8]">
      {/* Main image */}
      <div className="relative h-[50vh] w-full">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            priority
            className="object-cover"
          />
        ) 
        : (
          <div className="flex h-full w-full items-center justify-center bg-gray-200 text-gray-400 text-sm">
          </div>
        )
        }
      </div>

      {/* Top actions */}
      <div className="absolute right-3 top-3 flex items-center gap-2">
        <button
          aria-label={saved ? "Remove from saved" : "Save property"}
          onClick={handleHeartClick}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow backdrop-blur-sm transition hover:bg-white cursor-pointer"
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

      {showPicker && propertyId && (
        <WishlistPickerPopup
          propertyId={propertyId}
          propertyTitle={title}
          onClose={closePicker}
        />
      )}
    </div>
  );
}
