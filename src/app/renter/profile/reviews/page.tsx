"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";    
import Navbar from "@/src/components/shared/Navbar";
import { 
  ChevronLeft, 
  LogOut, 
  Camera,
   BadgeCheck   
} from "lucide-react";
import { RatingStars } from "@/src/components/ui/RatingStars";

interface PropertyReview {
  id: string;
  propertyName: string;
  propertyImage: string;
  rating: number;
  date: string;
  review: string;
}

interface HostReview {
  id: string;
  reviewerName: string;
  reviewerInitials: string;
  avatarColor: string;
  badge: "OWNER" | "BROKER";
  rating: number;
  review: string;
}

const currentUser = {
  name: "Toka Yasser",
  email: "toka@example.com",
  avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80",
  verified: true,
};

const propertyReviews: PropertyReview[] = [
  {
    id: "1",
    propertyName: "Lagoon Retreat",
    propertyImage: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=200&q=80",
    rating: 5,
    date: "Jun 2026",
    review: "Unreal pool and the smart-lock check-in was effortless. Would book again in a heartbeat.",
  },
  {
    id: "2",
    propertyName: "Golden Dunes",
    propertyImage: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=200&q=80",
    rating: 4,
    date: "May 2026",
    review: "Beautiful villa, quiet area. Beach was a little busy on the weekend but loved it overall.",
  },
];

const hostReviews: HostReview[] = [
  {
    id: "1",
    reviewerName: "Layla M.",
    reviewerInitials: "LM",
    avatarColor: "#6C8EBF",
    badge: "OWNER",
    rating: 5,
    review: "Wonderful guest — left the villa spotless and communicated clearly. Welcome any time!",
  },
  {
    id: "2",
    reviewerName: "Karim A.",
    reviewerInitials: "KA",
    avatarColor: "#C5A572",
    badge: "BROKER",
    rating: 5,
    review: "Respectful, on-time check-out, easy to coordinate with. A 5-star guest.",
  },
];

export default function ReviewsPage() {
    const router = useRouter();     
  const [activeTab, setActiveTab] = useState<"reviews" | "about">("reviews");

  return (
    <div className="min-h-screen bg-[#F4EBE1] premium-dashboard">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap');

        .premium-dashboard {
          font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .serif-title {
          font-family: 'Playfair Display', 'Georgia', serif;
        }
      `}</style>

      <Navbar bgColor="bg-[#F4EBE1]" />

      <div className="w-full px-8 pt-8 pb-16">

        {/* Profile Card Section */}
<div className="flex items-center gap-5 mb-8 ml-4">
  <div className="relative shrink-0">
    <div className="w-32 h-32 rounded-full overflow-hidden border border-white shadow-sm">
      <img 
        src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80" 
        alt={currentUser.name} 
        className="w-full h-full object-cover" 
      />
    </div>
    <button className="absolute bottom-0 right-0 w-8.5 h-8.5 bg-white rounded-full flex items-center justify-center shadow-md border border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer">
      <Camera className="w-3.5 h-3.5 text-[#5E6470]" />
    </button>
  </div>
  <div>
   <div className="flex items-center gap-1.5">
  <h2 className="serif-title text-[22px] font-semibold text-[#1B2A41] leading-tight">{currentUser.name}</h2>
  <BadgeCheck className="w-5 h-5 text-[#C5A572] fill-[#C5A572]/15 shrink-0" />
</div>
    <p className="text-[11.5px] text-[#5E6470] mt-0.5">{currentUser.email}</p>
    <button className="text-[11.5px] font-bold text-[#C5A572] underline underline-offset-2 mt-1 hover:text-[#b59562] transition-colors block cursor-pointer">
      Edit Profile
    </button>
  </div>
</div>

        {/* Back Button & Component Title */}
        <div className="flex items-center gap-2 mb-6">
          <button
  onClick={() => router.push("/renter/profile")}
  className="w-8.5 h-8.5 rounded-full flex items-center justify-center hover:bg-black/5 transition-colors cursor-pointer"
>
  <ChevronLeft className="w-5 h-5 text-[#1B2A41]" />
</button>
          <h1 className="serif-title text-[24px] font-semibold text-[#1B2A41] leading-tight">Reviews</h1>
        </div>

       {/* Rounded Segmented Tabs Component */}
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

        {/* Tab View Contents Panel */}
        {activeTab === "reviews" && (
          <div className="space-y-8 w-full animate-fade-in">
            {/* Subsection: Reviews I gave */}
<div>
  <p className="text-[10px] font-extrabold tracking-widest text-[#5E6470] uppercase mb-3">
    REVIEWS I GAVE · {propertyReviews.length}
  </p>
  <div className="space-y-3">
    {propertyReviews.map((review) => (
      <div key={review.id} className="bg-white rounded-[24px] p-5 border border-[#1B2A41]/5 shadow-sm hover:shadow-md transition-all duration-300">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
            <img src={review.propertyImage} alt={review.propertyName} className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-[15px] text-[#1B2A41] truncate leading-tight">{review.propertyName}</h3>
              <span className="text-[11px] text-[#5E6470] shrink-0">{review.date}</span>
            </div>
            <div className="mt-1">
              <RatingStars rating={review.rating} size={12} />
            </div>
            <p className="text-[11.5px] text-[#5E6470] leading-relaxed mt-2">{review.review}</p>
          </div>
        </div>
      </div>
    ))}
  </div>
</div>

{/* Subsection: What hosts say about me */}
<div>
  <p className="text-[10px] font-extrabold tracking-widest text-[#5E6470] uppercase mb-3">
    WHAT HOSTS SAY ABOUT ME · {hostReviews.length}
  </p>
  <div className="space-y-3">
    {hostReviews.map((review) => (
      <div key={review.id} className="bg-white rounded-[24px] p-5 border border-[#1B2A41]/5 shadow-sm hover:shadow-md transition-all duration-300">
        <div className="flex items-center gap-3 mb-2.5">
          <div 
            className="w-8.5 h-8.5 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0"
            style={{ backgroundColor: review.avatarColor }}
          >
            {review.reviewerInitials}
          </div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-[15px] text-[#1B2A41] leading-tight">{review.reviewerName}</h3>
            <span 
              className="text-[9px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider"
              style={{
                backgroundColor: review.badge === "OWNER" ? "#E3F3E6" : "rgba(197,165,114,0.15)",
                color: review.badge === "OWNER" ? "#2F8B4A" : "#C5A572",
              }}
            >
              {review.badge}
            </span>
          </div>
        </div>
        <RatingStars rating={review.rating} size={12} />
        <p className="text-[11.5px] text-[#5E6470] leading-relaxed italic mt-2">&quot;{review.review}&quot;</p>
      </div>
    ))}
  </div>
</div>  
          </div>
        )}

        {/* Tab View Contents Panel: About alternative view */}
        {activeTab === "about" && (
          <div className="bg-white rounded-[24px] p-5 border border-[#1B2A41]/5 shadow-sm w-full animate-fade-in">
            <p className="text-[11.5px] text-[#5E6470] leading-relaxed">
              About me section content goes here...
            </p>
          </div>
        )}

        {/* Redundancy Log Out button aligned centered cleanly at page bottom */}
        <div className="mt-12 flex justify-center w-full">
          <button className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-[12px] font-bold border border-red-200 text-red-500 bg-red-50/50 hover:bg-red-50 transition-colors cursor-pointer">
            <LogOut className="w-3.5 h-3.5" />
            Log Out
          </button>
        </div>

      </div>
    </div>
  );
}