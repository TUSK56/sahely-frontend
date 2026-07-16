"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Navbar from "@/src/components/shared/Navbar";
import { ChevronLeft, LogOut, Camera, BadgeCheck } from "lucide-react";
import { RatingStars } from "@/src/components/ui/RatingStars";
import Loader from "@/src/components/ui/loader";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { useProfile } from "@/src/features/hooks/useProfile";
import { useReviews } from "@/src/features/hooks/useReviews";
import { logoutUser } from "@/src/lib/api/auth";

const DEFAULT_AVATAR_URL = "/images/profileInfo.jpg";

export default function ReviewsPage() {
  const router = useRouter();
    const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  const [activeTab, setActiveTab] = useState<"reviews" | "about">("reviews");
  const { profile, isLoading: isProfileLoading } = useProfile();
  const {
    reviewsIGave,
    reviewsAboutMe,
    isLoading: isReviewsLoading,
    error,
    refetch,
  } = useReviews(profile?.id);

  const isLoading = isProfileLoading || isReviewsLoading;

  const displayName =
    [profile?.firstName, profile?.lastName].filter(Boolean).join(" ") ||
    profile?.fullLegalName ||
    profile?.email ||
    "";


      const handleLogout = async () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);
        try {
          await logoutUser();
        } finally {
          router.push("/login");
        }
      };
  return (
    <div className="min-h-screen bg-[#F4EBE1] premium-dashboard">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap');
        .premium-dashboard { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        .serif-title { font-family: 'Playfair Display', 'Georgia', serif; }
      `}</style>

      <Navbar bgColor="bg-[#F4EBE1]" />

      <div className="w-full px-8 pt-8 pb-16">
        {/* Profile Card Section */}
        <div className="flex items-center gap-5 mb-8 ml-4">
          <div className="relative shrink-0">
            <div className="w-32 h-32 rounded-full overflow-hidden border border-white shadow-sm">
              <img
                src={profile?.avatarUrl || DEFAULT_AVATAR_URL}
                alt={displayName}
                className="w-full h-full object-cover"
              />
            </div>
            <button className="absolute bottom-0 right-0 w-8.5 h-8.5 bg-white rounded-full flex items-center justify-center shadow-md border border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer">
              <Camera className="w-3.5 h-3.5 text-[#5E6470]" />
            </button>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="serif-title text-[22px] font-semibold text-[#1B2A41] leading-tight">
                {displayName}
              </h2>
              <BadgeCheck className="w-5 h-5 text-[#C5A572] fill-[#C5A572]/15 shrink-0" />
            </div>
            <p className="text-[11.5px] text-[#5E6470] mt-0.5">{profile?.email}</p>
            <button
              onClick={() => router.push("/renter/profile/editbio")}
              className="text-[11.5px] font-bold text-[#C5A572] underline underline-offset-2 mt-1 hover:text-[#b59562] transition-colors block cursor-pointer"
            >
              Edit Profile
            </button>
          </div>
        </div>

        {/* Back Button & Title */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => router.push("/renter/profile")}
            className="w-8.5 h-8.5 rounded-full flex items-center justify-center hover:bg-black/5 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 text-[#1B2A41]" />
          </button>
          <h1 className="serif-title text-[24px] font-semibold text-[#1B2A41] leading-tight">
            Reviews
          </h1>
        </div>

        {/* Tabs */}
        <div className="rounded-full bg-[#F4EBE1] border-2 border-[#C5A572]/40 p-2 flex mb-8 w-full shadow-sm">
          <button
            onClick={() => setActiveTab("reviews")}
            className={`flex-1 py-3.5 text-[15px] font-bold rounded-full transition-all cursor-pointer ${
              activeTab === "reviews"
                ? "bg-[#1B2A41] text-white shadow-md"
                : "text-[#1B2A41] hover:bg-white/50"
            }`}
          >
            Reviews I gave
          </button>
          <button
            onClick={() => setActiveTab("about")}
            className={`flex-1 py-3.5 text-[15px] font-bold rounded-full transition-all cursor-pointer ${
              activeTab === "about"
                ? "bg-[#1B2A41] text-white shadow-md"
                : "text-[#1B2A41] hover:bg-white/50"
            }`}
          >
            About me
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader size="lg" />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : (
          <>
            {activeTab === "reviews" && (
              <div className="space-y-8 w-full animate-fade-in">
                <div>
                  <p className="text-[10px] font-extrabold tracking-widest text-[#5E6470] uppercase mb-3">
                    REVIEWS I GAVE · {reviewsIGave.length}
                  </p>
                  <div className="space-y-3">
                    {reviewsIGave.map((review) => (
                      <div
                        key={review.id}
                        className="bg-white rounded-[24px] p-5 border border-[#1B2A41]/5 shadow-sm hover:shadow-md transition-all duration-300"
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-[#F4EBE1]">
                            {review.property?.coverImage && (
                              <img
                                src={review.property.coverImage}
                                alt={review.property?.title}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-bold text-[15px] text-[#1B2A41] truncate leading-tight">
                                {review.property?.title ?? "—"}
                              </h3>
                              <span className="text-[11px] text-[#5E6470] shrink-0">
                                {review.createdAt
                                  ? new Date(review.createdAt).toLocaleDateString("en-US", {
                                      month: "short",
                                      year: "numeric",
                                    })
                                  : ""}
                              </span>
                            </div>
                            <div className="mt-1">
                              <RatingStars rating={review.rating} size={12} />
                            </div>
                            <p className="text-[11.5px] text-[#5E6470] leading-relaxed mt-2">
                              {review.comment}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-extrabold tracking-widest text-[#5E6470] uppercase mb-3">
                    WHAT HOSTS SAY ABOUT ME · {reviewsAboutMe.length}
                  </p>
                  <div className="space-y-3">
                    {reviewsAboutMe.map((review) => {
                      const initials = [
                        review.reviewer?.firstName?.[0],
                        review.reviewer?.lastName?.[0],
                      ]
                        .filter(Boolean)
                        .join("")
                        .toUpperCase();
                      const isOwner = review.reviewer?.role?.toUpperCase() === "OWNER";

                      return (
                        <div
                          key={review.id}
                          className="bg-white rounded-[24px] p-5 border border-[#1B2A41]/5 shadow-sm hover:shadow-md transition-all duration-300"
                        >
                          <div className="flex items-center gap-3 mb-2.5">
                            <div
                              className="w-8.5 h-8.5 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                              style={{ backgroundColor: isOwner ? "#6C8EBF" : "#C5A572" }}
                            >
                              {initials || "?"}
                            </div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-[15px] text-[#1B2A41] leading-tight">
                                {[review.reviewer?.firstName, review.reviewer?.lastName]
                                  .filter(Boolean)
                                  .join(" ")}
                              </h3>
                              <span
                                className="text-[9px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider"
                                style={{
                                  backgroundColor: isOwner ? "#E3F3E6" : "rgba(197,165,114,0.15)",
                                  color: isOwner ? "#2F8B4A" : "#C5A572",
                                }}
                              >
                                {review.reviewer?.role ?? ""}
                              </span>
                            </div>
                          </div>
                          <RatingStars rating={review.rating} size={12} />
                          <p className="text-[11.5px] text-[#5E6470] leading-relaxed italic mt-2">
                            &quot;{review.comment}&quot;
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "about" && (
              <div className="bg-white rounded-[24px] p-5 border border-[#1B2A41]/5 shadow-sm w-full animate-fade-in">
                <p className="text-[11.5px] text-[#5E6470] leading-relaxed">
                  {profile?.aboutYou || "About me section content goes here..."}
                </p>
              </div>
            )}
          </>
        )}

        <div className="mt-12 flex justify-center w-full">
          <button
           onClick={handleLogout}
            disabled={isLoggingOut}
          className="flex items-center gap-2 px-12 py-2.5
           rounded-xl text-[12px] font-bold border border-red-200
            text-red-500 bg-red-50/50 hover:bg-red-50 transition-colors
             cursor-pointer">
            <LogOut className="w-3.5 h-3.5" />
                        <span className="text-sm">{isLoggingOut ? "Logging out..." : "Logout"}</span>

          </button>
        </div>
      </div>
    </div>
  );
}