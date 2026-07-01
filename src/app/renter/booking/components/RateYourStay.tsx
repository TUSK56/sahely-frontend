"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { RatingStars } from "@/src/components/ui/RatingStars";

export function RateYourStay() {
  const [rating, setRating] = useState(0);

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-6 flex flex-col items-center text-center gap-2">
      <Star className="w-5 h-5 text-[#C9A04A]" />
      <h3 className="text-[#1A1A1A] font-bold text-sm">Rate your stay</h3>
      <p className="text-xs text-[#5E6470]">Earn +50 luxury Points for your review</p>
      <RatingStars interactive rating={rating} onRate={setRating} size={28} className="mt-1" />
      {rating > 0 && (
        <p className="text-xs text-[#5E6470] mt-1">
          Thanks for rating your stay {rating} star{rating > 1 ? "s" : ""}!
        </p>
      )}
    </div>
  );
}
