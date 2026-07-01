"use client";

import { useState } from "react";
import { ChevronDown, Router, Sparkles } from "lucide-react";
import { RatingStars } from "@/src/components/ui/RatingStars";
import {useRouter} from "next/navigation";
export function StayReviewPrompt() {
  const [rating, setRating] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [review, setReview] = useState("");
const router = useRouter();
  return (
    <>
    <div className=" rounded-2xl border border-[#EDEBE6] shadow-sm p-6 flex flex-col items-center text-center gap-2">
      <h3 className="text-[#1A1A1A] font-bold text-base">How was your stay?</h3>
      <p className="text-xs text-[#5E6470] max-w-xs">
        Your feedback helps us improve the Sahely experience for everyone.
      </p>
      <RatingStars interactive rating={rating} onRate={setRating} size={22} className="mt-2" />

    <button
  onClick={() => {
    setShowForm((s) => !s);
    router.push("/renter/booking/review");
  }}
  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#EDEBE6] bg-white px-4 py-3 text-sm font-semibold text-[#1A1A1A] transition-colors hover:border-[#1B2A41] cursor-pointer"
>
  <Sparkles className="h-3.5 w-3.5 text-[#C9A04A]" />

  <span>Write a review · earn +5</span>

 
</button>
   
    </div>

    <div className="mt-4 text-xs  flex items-center gap-1.5 justify-center ">
      <span className="text-[#5E6470]">
        Need help with this reservation? 
        <span className="text-[#C9A04A] font-semibold cursor-pointer underline">
          Contact Support
        </span>
      </span>
    </div>
     </>
  );
}
