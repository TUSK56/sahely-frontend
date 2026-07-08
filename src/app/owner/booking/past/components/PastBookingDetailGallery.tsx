"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

interface PastBookingDetailGalleryProps {
  images: string[];
  propertyName: string;
  badgeLabel: string;
}

export function PastBookingDetailGallery({
  images,
  propertyName,
  badgeLabel,
}: PastBookingDetailGalleryProps) {
  const router = useRouter();
  const [current, setCurrent] = useState(0);

  return (
    <div className="relative h-56 sm:h-64 w-full overflow-hidden rounded-2xl">
      <img
        src={images[current]}
        alt={propertyName}
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/0 to-transparent" />

      <button
        type="button"
        onClick={() => router.back()}
        aria-label="Go back"
        className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#1B2A41] shadow transition hover:bg-white cursor-pointer"
      >
        <ChevronLeft size={18} />
      </button>

      <span className="absolute right-4 top-4 rounded-full bg-[#00000066] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white">
        {badgeLabel}
      </span>

      {images.length > 1 && (
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
          {images.map((image, i) => (
            <button
              key={image}
              type="button"
              aria-label={`Show image ${i + 1}`}
              onClick={() => setCurrent(i)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                i === current ? "w-4 bg-white" : "w-1.5 bg-white/50"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
