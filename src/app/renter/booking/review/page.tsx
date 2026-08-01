"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MapPin, CheckCircle2, Sparkles, Plus } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import { RatingStars } from "@/src/components/ui/RatingStars";
import {
  getBookingById,
  type BookingItemResponse,
} from "@/src/app/renter/booking/bookingService";
import { getPropertyById } from "@/src/app/renter/propertyService";
import type { Property } from "@/src/types/property";
import { getBookingReview, saveBookingReview } from "@/src/lib/api/bookingReviewsStore";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";

// Shown only while the booking hasn't loaded yet (or failed to load) — never
// overrides real booking/property data once it's available. No stock-photo
// URL: a null image renders a placeholder instead of implying a specific
// property that isn't actually this booking's.
const FALLBACK_PROPERTY = {
  name: "Your Stay",
  location: "North Coast, Egypt",
  image: null as string | null,
};

function WriteReviewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { basePath } = useRoleBasePath();
  const bookingId = searchParams.get("id");

  const [booking, setBooking] = useState<BookingItemResponse | null>(null);
  const [propertyData, setPropertyData] = useState<Property | null>(null);

  useEffect(() => {
    setBooking(null);
    setPropertyData(null);
    if (!bookingId) return;
    let active = true;
    getBookingById(bookingId)
      .then((res) => {
        if (active) setBooking(res.data ?? null);
      })
      .catch(() => {
        if (active) setBooking(null);
      });
    return () => {
      active = false;
    };
  }, [bookingId]);

  useEffect(() => {
    if (!booking?.propertyId) return;
    let active = true;
    getPropertyById(booking.propertyId)
      .then((res) => {
        if (active) setPropertyData(res.data ?? null);
      })
      .catch(() => {
        if (active) setPropertyData(null);
      });
    return () => {
      active = false;
    };
  }, [booking?.propertyId]);

  // Property fetch (cover-first images, structured location) takes priority
  // over the booking's own flat fields, which take priority over the
  // loading/error fallback — same precedence used everywhere else in this
  // feature (ActiveBookingCard, UpcomingBookingCard, Stay Info panel).
  const property = booking
    ? {
        name: propertyData?.title || booking.title,
        location: propertyData?.location
          ? `${propertyData.location.city}, ${propertyData.location.country}`
          : booking.location || "North Coast, Egypt",
        image: propertyData?.images?.[0] || booking.propertyImage || null,
      }
    : FALLBACK_PROPERTY;

  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!bookingId) return;
    const existing = getBookingReview(bookingId);
    if (existing) {
      setRating(existing.rating);
      setReview(existing.comment);
    } else {
      const ratingParam = Number(searchParams.get("rating"));
      if (ratingParam > 0) setRating(ratingParam);
    }
  }, [bookingId, searchParams]);

  const handleAddPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotos((prev) => [...prev, URL.createObjectURL(file)]);
    e.target.value = "";
  };

  const handleSubmit = () => {
    if (!bookingId || rating === 0) return;
    saveBookingReview(bookingId, { rating, comment: review });
    setSubmitted(true);
    router.push(`${basePath}/booking/past?id=${bookingId}`);
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
      <Navbar />

      <div className="flex-1 flex justify-center px-4 sm:px-6 lg:px-8 pb-10 pt-5">
        <div className="w-full  flex flex-col gap-5">
          <h1 className="text-xl font-bold text-center text-[#1A1A1A]">
            Write a Review
          </h1>

          {/* Hero image */}
          <div className="relative w-full rounded-2xl overflow-hidden" style={{ height: 190 }}>
            {property.image ? (
              <img
                src={property.image}
                alt={property.name}
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-[#EAEAEA] text-[#B8BCC4]">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A41]/85 via-[#1B2A41]/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 px-5 py-4">
              <h2 className="text-white font-bold text-xl leading-tight drop-shadow">
                {property.name}
              </h2>
              <p className="text-white/70 text-sm mt-0.5">{property.location}</p>
            </div>
          </div>

          {/* Property info */}
          <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5 flex flex-col items-center text-center gap-2">
            <div className="flex items-center gap-1.5 text-sm font-medium text-[#1A1A1A]">
              <MapPin className="w-3.5 h-3.5 text-[#C9A04A]" />
              {property.location}
            </div>
            <div className="flex items-center gap-1.5 text-sm text-[#5E6470]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" />
              Verified Property Managed by Sahely
            </div>
            <p className="text-xs text-gray-500 italic mt-1 max-w-md leading-relaxed">
              Your feedback matters! We personalize future recommendations.
              Automatic reviews from verified guests build the reputation of
              the Sahely community.
            </p>
          </div>

          {/* Reward banner */}
          <div className="rounded-2xl bg-[#1B2A41] px-5 py-4 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#C9A04A] shrink-0" />
            <div>
              <p className="text-sm font-bold text-white">+5 Stars Reward</p>
              <p className="text-xs text-white/60 mt-0.5 max-w-sm">
                Submit your review and earn +5 in loyalty points instantly.
              </p>
            </div>
          </div>

          {/* Review form */}
          <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-6 flex flex-col gap-5">
            <div className="flex flex-col items-center text-center gap-1">
              <h3 className="text-lg font-bold text-[#1A1A1A]">How was your stay?</h3>
              <p className="text-sm text-[#5E6470]">
                Rate your experience at {property.name}
              </p>
              <RatingStars interactive rating={rating} onRate={setRating} size={30} className="mt-2 " />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-[#1A1A1A]">Your review</label>
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Tell others about the property, cleanliness, check-in process, and how your amenities felt..."
                className="w-full min-h-[100px] resize-none rounded-xl border border-[#EDEBE6] p-3 text-sm text-[#1A1A1A] placeholder-[#9CA3AF] outline-none transition-colors focus:border-[#1B2A41]"
              />
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-[#1A1A1A]">Add photos</label>
                <span className="text-xs font-semibold text-[#C9A04A]">+5 for photo bonus</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {photos.map((photo, i) => (
                  <div
                    key={i}
                    className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#EDEBE6]"
                  >
                    <img src={photo} alt="" className="h-full w-full object-cover" />
                  </div>
                ))}
                <label className="flex w-16 h-16 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-dashed border-[#EDEBE6] text-[#9CA3AF] transition-colors hover:border-[#1B2A41] hover:text-[#1B2A41]">
                  <Plus className="w-4 h-4" />
                  <span className="text-[10px] font-medium">Photo</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleAddPhoto} />
                </label>
              </div>
            </div>

            {rating === 0 && (
              <p className="text-xs text-[#A64A4A] text-center -mt-2">
                Pick a star rating before submitting.
              </p>
            )}

            <div className="flex items-center gap-3 mt-1">
              <button
                onClick={handleSubmit}
                disabled={rating === 0 || !bookingId}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#1B2A41] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#243652] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-4 h-4 text-[#C9A04A]" />
                {submitted ? "Review Submitted" : "Submit Review & earn +5"}
              </button>
              <button
                onClick={() => router.back()}
                className="px-6 py-3 text-sm font-semibold text-[#5E6470] transition-colors hover:text-[#1A1A1A] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function WriteReviewPage() {
  return (
    <Suspense fallback={null}>
      <WriteReviewContent />
    </Suspense>
  );
}
