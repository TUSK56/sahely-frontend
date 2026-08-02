"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Heart, ImageOff, X } from "lucide-react";
import { cn, filterValidImageUrls } from "@/src/lib/utils";
import { useWishlistToggle } from "@/src/features/hooks/useWishlistToggle";
import WishlistPickerPopup from "@/src/components/shared/WishlistPickerPopup";

interface BookingGalleryProps {
  title: string;
  location: string;
  images: string[];
  checkInLabel?: string;
  checkOutLabel?: string;
  status?: string;
  propertyId?: string | number;
}

export function BookingGallery({
  title,
  location,
  images,
  checkInLabel,
  checkOutLabel,
  status,
  propertyId,
}: BookingGalleryProps) {
  const { wishlisted: saved, showPicker, openPicker, closePicker } = useWishlistToggle(propertyId ?? "");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const handleHeartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (propertyId) {
      openPicker();
    }
  };

  // Backends have been observed returning null/empty-string entries inside
  // an otherwise-valid images array — filtering once here means every <img>
  // below is guaranteed a real src, instead of each one needing its own check.
  const validImages = filterValidImageUrls(images);

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);
  const showPrev = () =>
    setLightboxIndex((i) => (i === null ? i : (i - 1 + validImages.length) % validImages.length));
  const showNext = () =>
    setLightboxIndex((i) => (i === null ? i : (i + 1) % validImages.length));

  useEffect(() => {
    if (lightboxIndex === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [lightboxIndex]);

  const thumbnails = validImages.slice(1, 5);
  const extraCount = validImages.length - 1 - thumbnails.length;
  const hasImages = validImages.length > 0;

  return (
    <>
      <div className="w-full">
        {/* Hero image */}
        <button
          onClick={hasImages ? () => openLightbox(0) : undefined}
          disabled={!hasImages}
          className="relative w-full overflow-hidden rounded-2xl bg-gray-100 cursor-pointer block disabled:cursor-default"
          style={{ height: 260 }}
        >
          {hasImages ? (
            <img
              src={validImages[0]}
              alt={title}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gray-200 text-gray-400 text-sm">
              <ImageOff className="w-8 h-8" />
              No image available
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A41]/80 via-[#1B2A41]/10 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 px-5 py-4 text-left">
            <h1 className="text-white font-bold text-xl sm:text-2xl leading-tight drop-shadow">
              {title}
            </h1>
            <div className="flex items-center gap-2 text-white/70 text-xs sm:text-sm mt-0.5">
              <span>{location}</span>
              {checkInLabel && checkOutLabel && (
                <>
                  <span className="text-white/40">•</span>
                  <span>
                    {checkInLabel} – {checkOutLabel}
                  </span>
                </>
              )}
            </div>
          </div>

          {status && (
            <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold capitalize text-[#1A1A1A] shadow backdrop-blur-sm">
              {status}
            </span>
          )}

          <span
            role="button"
            aria-label={saved ? "Remove from saved" : "Save property"}
            onClick={handleHeartClick}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow backdrop-blur-sm transition hover:bg-white cursor-pointer"
          >
            <Heart
              size={15}
              className={cn(
                "transition-colors",
                saved ? "fill-red-600 text-red-700" : "text-gray-700"
              )}
            />
          </span>
        </button>

        {showPicker && propertyId && (
          <WishlistPickerPopup
            propertyId={propertyId}
            propertyTitle={title}
            onClose={closePicker}
          />
        )}

        {/* Thumbnails */}
        <div className="mt-2.5 grid grid-cols-4 gap-2.5">
          {thumbnails.map((src, i) => {
            const isLast = i === thumbnails.length - 1;
            return (
              <button
                key={src + i}
                onClick={() => openLightbox(i + 1)}
                className="relative aspect-square overflow-hidden rounded-xl cursor-pointer"
              >
                <img
                  src={src}
                  alt=""
                  className={cn(
                    "h-full w-full object-cover",
                    isLast && extraCount > 0 && "brightness-75"
                  )}
                />
                {isLast && extraCount > 0 && (
                  <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-white">
                    +{extraCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={closeLightbox}
        >
          <button
            aria-label="Close gallery"
            onClick={closeLightbox}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>

          <span className="absolute left-4 top-4 text-sm text-white/70">
            {lightboxIndex + 1} / {validImages.length}
          </span>

          <button
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation();
              showPrev();
            }}
            className="absolute left-2 sm:left-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <ChevronLeft size={22} />
          </button>

          <img
            src={validImages[lightboxIndex]}
            alt={title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain"
          />

          <button
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation();
              showNext();
            }}
            className="absolute right-2 sm:right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      )}
    </>
  );
}
