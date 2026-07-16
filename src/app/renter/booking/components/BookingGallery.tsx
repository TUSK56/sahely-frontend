"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Heart, X } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface BookingGalleryProps {
  title: string;
  location: string;
  images: string[];
  checkInLabel?: string;
  checkOutLabel?: string;
  status?: string;
}

export function BookingGallery({
  title,
  location,
  images,
  checkInLabel,
  checkOutLabel,
  status,
}: BookingGalleryProps) {
  const [saved, setSaved] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);
  const showPrev = () =>
    setLightboxIndex((i) => (i === null ? i : (i - 1 + images.length) % images.length));
  const showNext = () =>
    setLightboxIndex((i) => (i === null ? i : (i + 1) % images.length));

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

  const thumbnails = images.slice(1, 5);
  const extraCount = images.length - 1 - thumbnails.length;

  return (
    <>
      <div className="w-full">
        {/* Hero image */}
        <button
          onClick={() => openLightbox(0)}
          className="relative w-full overflow-hidden rounded-2xl bg-gray-100 cursor-pointer block"
          style={{ height: 260 }}
        >
          <img
            src={images[0]}
            alt={title}
            className="absolute inset-0 h-full w-full object-cover"
          />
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
            onClick={(e) => {
              e.stopPropagation();
              setSaved((s) => !s);
            }}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow backdrop-blur-sm transition hover:bg-white"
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
            {lightboxIndex + 1} / {images.length}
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
            src={images[lightboxIndex]}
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
