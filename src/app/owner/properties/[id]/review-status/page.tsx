"use client";

import { useRouter, useParams } from "next/navigation";
import Sidebar from "@/src/components/layout/OwnerSidebar/ownersidebar";
import Navbar from "@/src/components/shared/Navbar";
import {
  Camera,
  Building2,
  BarChart3,
  MessageCircle,
  ImageIcon,
} from "lucide-react";

interface TeamNeed {
  id: string;
  icon: "camera" | "building";
  title: string;
  description: string;
}

const teamNeeds: TeamNeed[] = [
  {
    id: "photos",
    icon: "camera",
    title: "Brighter daytime photos",
    description:
      "The living-room shots are dark — reshoot in morning light, vertical.",
  },
  {
    id: "compound",
    icon: "building",
    title: "Add the compound name",
    description: "Location is missing the gated-compound field.",
  },
];

const priceRecommendation = {
  current: 5500,
  suggested: 6800,
  changePct: 24,
  reason:
    "Similar 3-bed villas in Marassi with a pool rent at EGP 6,500-7,200 this season. You can keep your price — this is a suggestion.",
};

const reviewer = {
  name: "Toka",
  team: "the Sahely team",
  avatar: "https://randomuser.me/api/portraits/women/68.jpg",
  online: true,
};

function NeedIcon({ icon }: { icon: TeamNeed["icon"] }) {
  const Icon = icon === "camera" ? Camera : Building2;
  return (
    <div className="w-10 h-10 rounded-xl bg-[#FFF2D4] flex items-center justify-center shrink-0">
      <Icon className="w-4.5 h-4.5 text-[#1B2A41]" />
    </div>
  );
}

export default function ReviewStatusPage() {
  const router = useRouter();
  const params = useParams();
  const propertyId = params?.id as string;

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] review-status">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .review-status { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 md:ml-[260px]">
        <Navbar bgColor="bg-white" />

        <div className="w-full px-4 sm:px-6 lg:px-8 pb-12 pt-6">
          {/* Breadcrumb */}
          <p className="text-xs text-[#5E6470] mb-4">
            <button
              onClick={() => router.push("/owner/properties")}
              className="hover:underline"
            >
              My Properties
            </button>
            <span className="mx-1.5">/</span>
            <span className="text-[#1A1A1A] font-medium">Review Status</span>
          </p>

          {/* No max-width cap: content fills the full available width on every
              screen size, exactly like the Figma frame (which stretches edge
              to edge inside the content area, not centered in a fixed box). */}
          <div className="w-full">
            {/* Almost there banner */}
            <div className="rounded-2xl bg-[#F7EAD0] border border-[#EAD3A0] px-4 py-8 flex items-start gap-3 mb-8">
              <div className="w-9 h-9 rounded-lg bg-[#D97706] flex items-center justify-center shrink-0">
                <ImageIcon className="w-4.5 h-4.5 text-white" />
              </div>
              <div>
                <p className="text-[#785A00] font-bold text-sm">
                  Almost there — 2 changes
                </p>
                <p className="text-[#D97706] text-xs mt-0.5 font-medium">
                  Make these and we&apos;ll publish within the hour.
                </p>
              </div>
            </div>

            {/* What the team needs */}
            <p className="text-[#5E6470] text-xs font-bold tracking-[0.15em] uppercase mb-3">
              What the team needs
            </p>
            <div className="flex flex-col gap-3 mb-6">
              {teamNeeds.map((need) => (
                <div
                  key={need.id}
                  className="bg-white rounded-2xl px-5 py-8 shadow-sm border border-gray-100 flex items-start gap-3"
                >
                  <NeedIcon icon={need.icon} />
                  <div>
                    <p className="text-[#1A1A1A] text-sm font-bold mb-0.5">
                      {need.title}
                    </p>
                    <p className="text-[#5E6470] text-xs leading-relaxed">
                      {need.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

               {/* Price recommendation */}
            <div className="bg-[#1B2A41] rounded-2xl px-6 py-11 mb-6">
              <p className="flex items-center gap-2 text-white/60 text-xs font-semibold uppercase tracking-[0.15em] mb-3">
                <BarChart3 className="w-3.5 h-3.5" /> Price recommendation
              </p>
              <div className="flex flex-wrap items-baseline gap-3 mb-3">
                <span className="text-[#C5A572] text-sm line-through">
                  EGP {priceRecommendation.current.toLocaleString()}
                </span>
                <span className="text-[#C5A572] font-bold text-2xl">
                  EGP {priceRecommendation.suggested.toLocaleString()}
                </span>
                <span className="bg-[#C5A572] text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                  +{priceRecommendation.changePct}%
                </span>
              </div>
              <p className="text-white/70 text-xs leading-relaxed mb-5">
                {priceRecommendation.reason}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button className="bg-[#C5A572] text-[#1B2A41] text-sm font-bold px-5 py-4 rounded-xl hover:bg-[#D4B584] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-white/50">
                  Use {priceRecommendation.suggested.toLocaleString()}
                </button>
                <button className="border border-white/30 text-white text-sm font-semibold px-5 py-4 rounded-xl hover:bg-white/5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-white/50">
                  Keep mine
                </button>
              </div>
            </div>

            {/* Chat with reviewer */}
            <div className="bg-white rounded-2xl px-5 py-6 shadow-sm border border-gray-100 flex items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <img
                    src={reviewer.avatar}
                    alt={reviewer.name}
                    className="w-11 h-11 rounded-full object-cover"
                  />
                  {reviewer.online && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#1B7A43] border-2 border-white" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[#1A1A1A] text-sm font-bold truncate">
                    Chat with your reviewer
                  </p>
                  <p className="text-[#5E6470] text-xs truncate">
                    {reviewer.name} from {reviewer.team} ·{" "}
                    {reviewer.online ? "online" : "offline"}
                  </p>
                </div>
              </div>
              <button
                onClick={() =>
                  router.push(`/owner/properties/${propertyId}/chat`)
                }
                className="w-10 h-10 rounded-full bg-[#1B2A41] hover:bg-[#243652] transition-colors flex items-center justify-center shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]"
              >
                <MessageCircle className="w-4.5 h-4.5 text-white" />
              </button>
            </div>

            {/* Make changes & resubmit */}
            <button className="w-full bg-[#1B2A41] hover:bg-[#243652] transition-colors text-white text-sm font-bold py-3.5 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]">
              Make changes &amp; resubmit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}