"use client";

import { useState } from "react";
import {
  Star,
  Copy,
  Check,
  X,
  User,
  ArrowRight,
  Home,
  Building,
  ShieldCheck,
  FileText,
  Users,
  ClipboardCheck,
  MessageSquare,
  Bell,
  ArrowUp,
  RefreshCcw,
  Award,
  Clock,
  Waves,
} from "lucide-react";
import { FaInstagram } from "react-icons/fa";
import Navbar from "@/src/components/shared/Navbar";
import { useReferral } from "@/src/features/hooks/useReferral";

type Level = {
  id: number;
  icon: React.ReactNode;
  iconColor: string;
  iconBg: string;
  name: string;
  desc: string;
  stars: number;
  starColor: string;
  starBg: string;
  isCurrent?: boolean;
  isTop?: boolean;
  perks: string[];
  reward: string;
};

type EarnItem = {
  icon: React.ReactNode;
  iconColor: string;
  iconBg: string;
  title: string;
  desc: string;
  reward: string;
  rewardColor: string;
  highlight?: boolean;
};

const levels: Level[] = [
  {
    id: 1,
    icon: <User className="w-5 h-5" />,
    iconColor: "text-[#3B82F6]",
    iconBg: "bg-[#DBEAFE]",
    name: "Beach Walker",
    desc: "Standard booking & dashboard",
    stars: 0,
    starColor: "text-[#1B2A41]",
    starBg: "bg-[#1B2A41]/10",
    perks: ["Standard booking access", "Full dashboard access"],
    reward: "Welcome to Al Mawsem",
  },
  {
    id: 2,
    icon: <ArrowRight className="w-5 h-5" />,
    iconColor: "text-[#0EA5E9]",
    iconBg: "bg-[#E0F2FE]",
    name: "Shore Explorer",
    desc: "Late checkout · early check-in",
    stars: 15,
    starColor: "text-[#1B2A41]",
    starBg: "bg-[#1B2A41]/10",
    perks: [
      "Late checkout (subject to availability)",
      "Early check-in (subject to availability)",
    ],
    reward: "Flexible Check-in / Check-out",
  },
  {
    id: 3,
    icon: <Waves className="w-5 h-5" />,
    iconColor: "text-white",
    iconBg: "bg-[#13B4EB]",
    name: "Wave Rider",
    desc: "15% off concierge + priority support",
    stars: 40,
    starColor: "text-[#C9A04A]",
    starBg: "bg-white/10",
    isCurrent: true,
    perks: [
      "15% off concierge services",
      "Priority customer support",
      "Everything from Shore Explorer",
    ],
    reward: "Concierge Discount Unlocked",
  },
  {
    id: 4,
    icon: <Home className="w-5 h-5" />,
    iconColor: "text-[#D97706]",
    iconBg: "bg-[#FEF0DC]",
    name: "Coastal Regular",
    desc: "Welcome basket + 200 EGP credit",
    stars: 80,
    starColor: "text-[#1B2A41]",
    starBg: "bg-[#1B2A41]/10",
    perks: [
      "Welcome basket on arrival",
      "200 EGP stay credit",
      "Everything from Wave Rider",
    ],
    reward: "200 EGP Credit + Welcome Basket",
  },
  {
    id: 5,
    icon: <Star className="w-5 h-5" />,
    iconColor: "text-[#9333EA]",
    iconBg: "bg-[#F3E8FF]",
    name: "Sand VIP",
    desc: "Free cleaning + airport pickup",
    stars: 140,
    starColor: "text-[#1B2A41]",
    starBg: "bg-[#1B2A41]/10",
    perks: [
      "Free professional cleaning",
      "Early access to new listings (48h)",
      "Everything from Coastal Regular",
    ],
    reward: "Free Airport Pickup — Cairo to compound",
  },
  {
    id: 6,
    icon: <Building className="w-5 h-5" />,
    iconColor: "text-[#DC2626]",
    iconBg: "bg-[#FEE2E2]",
    name: "Elite Coaster",
    desc: "Free concierge + 3 cancel tokens",
    stars: 220,
    starColor: "text-[#1B2A41]",
    starBg: "bg-[#1B2A41]/10",
    perks: [
      "Free concierge service",
      "3 free cancellation tokens",
      "Everything from Sand VIP",
    ],
    reward: "Free Concierge Season Pass",
  },
  {
    id: 7,
    icon: <Award className="w-5 h-5" />,
    iconColor: "text-[#C9A04A]",
    iconBg: "bg-white/10",
    name: "Sahely Ambassador",
    desc: "Free weekend + season party invite",
    stars: 500,
    starColor: "text-[#C9A04A]",
    starBg: "bg-white/10",
    isTop: true,
    perks: [
      "Free weekend stay",
      "Invite to season closing party",
      "Everything from Elite Coaster",
    ],
    reward: "Free Weekend Stay + VIP Party Invite",
  },
];

const earnItems: EarnItem[] = [
  {
    icon: <ShieldCheck className="w-5 h-5" />,
    iconColor: "text-white",
    iconBg: "bg-[#22C55E]",
    title: "Verify your identity",
    desc: "One-time · ID + live selfie",
    reward: "+5 ★",
    rewardColor: "text-[#C9A04A]",
  },
  {
    icon: <FileText className="w-5 h-5" />,
    iconColor: "text-[#3B82F6]",
    iconBg: "bg-[#DBEAFE]",
    title: "Complete first booking",
    desc: "One-time · must check in",
    reward: "+10 ★",
    rewardColor: "text-[#C9A04A]",
  },
  {
    icon: <Users className="w-5 h-5" />,
    iconColor: "text-[#D97706]",
    iconBg: "bg-[#FEF0DC]",
    title: "Refer a friend who stays",
    desc: "Per friend · must complete a stay",
    reward: "+15 ★",
    rewardColor: "text-[#C9A04A]",
  },
  {
    icon: <ClipboardCheck className="w-5 h-5" />,
    iconColor: "text-[#0D9488]",
    iconBg: "bg-[#CCFBF1]",
    title: "Complete arrival checklist",
    desc: "Per stay",
    reward: "+5 ★",
    rewardColor: "text-[#C9A04A]",
  },
  {
    icon: <Star className="w-5 h-5" />,
    iconColor: "text-[#D4A017]",
    iconBg: "bg-[#FEF3C7]",
    title: "Review with text + photo",
    desc: "Per stay · both required",
    reward: "+5 ★",
    rewardColor: "text-[#C9A04A]",
  },
  {
    icon: <FaInstagram className="w-5 h-5" />,
    iconColor: "text-[#EC4899]",
    iconBg: "bg-[#FCE7F3]",
    title: "Share on IG Stories @sahelyeg",
    desc: "Per stay · keep up 24h+",
    reward: "+5 ★",
    rewardColor: "text-[#C9A04A]",
  },
  {
    icon: <Bell className="w-5 h-5" />,
    iconColor: "text-[#3B82F6]",
    iconBg: "bg-[#DBEAFE]",
    title: "Book a concierge service",
    desc: "Per service",
    reward: "+3 ★",
    rewardColor: "text-[#C9A04A]",
  },
  {
    icon: <ArrowUp className="w-5 h-5" />,
    iconColor: "text-[#6B7280]",
    iconBg: "bg-[#F3F4F6]",
    title: "Stay 3+ nights or book off-peak",
    desc: "Bonus per stay (each)",
    reward: "+5 ★",
    rewardColor: "text-[#C9A04A]",
  },
  {
    icon: <RefreshCcw className="w-5 h-5" />,
    iconColor: "text-[#EA580C]",
    iconBg: "bg-[#FFEDD5]",
    title: "Come back · 2nd / 3rd+ booking",
    desc: "Loyalty bonus",
    reward: "+10-15 ★",
    rewardColor: "text-[#C9A04A]",
  },
  {
    icon: <Building className="w-5 h-5" />,
    iconColor: "text-[#C9A04A]",
    iconBg: "bg-white/10",
    title: "Refer an owner who lists",
    desc: "HUGE · ONE-TIME",
    reward: "+50 ★",
    rewardColor: "text-[#C9A04A]",
    highlight: true,
  },
];

export default function AlMawsemPage() {
  const [copied, setCopied] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const { referral, isLoading: isReferralLoading, error: referralError, refetch: refetchReferral } = useReferral();
  const currentStars = 47;
  const nextLevelStars = 80;
  const progressPct = Math.min(
    100,
    Math.round((currentStars / nextLevelStars) * 100)
  );

  const handleCopy = () => {
    if (!referral?.referral_code) return;
    navigator.clipboard.writeText(referral.referral_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#F4EBE1] premium-dashboard">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');

        .premium-dashboard {
          font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
      `}</style>

      <Navbar bgColor="bg-[#F4EBE1]" />

      <div className="w-full px-8 pt-8 pb-16">
        {/* Hero: AL MAWSEM card */}
        <div className="rounded-[24px] bg-[#1B2A41] text-white p-8 mb-10 relative overflow-hidden shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 text-[#C9A04A] font-serif text-2xl tracking-[0.15em] uppercase mb-1">
                AL MAWSEM
              </div>
              <p className="text-white/60 text-[14px] font-medium tracking-wide">
                Season 2026 • Battle Pass
              </p>
            </div>
            <div className="flex items-center gap-3 text-right">
              <div className="text-[2.5rem] font-bold text-[#C9A04A] leading-none">
                {currentStars}
              </div>
              <div className="text-left">
                <div className="text-[14px] font-semibold text-white/90">
                  Sahel Stars
                </div>
                <div className="text-[10px] text-white/40 mt-0.5">
                  Current Balance
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="flex items-center gap-4 flex-1">
             <div className="w-14 h-14 rounded-2xl bg-[#13B4EB] flex items-center justify-center shadow-lg">
                <Waves className="w-7 h-7 text-white opacity-90" />
              </div>
              <div className="flex-1">
                <div className="text-[10px] tracking-[0.1em] uppercase text-white/50 mb-1 font-semibold">
                  LEVEL 3 OF 7
                </div>
                <div className="text-2xl font-bold text-white mb-3">
                  Wave Rider
                </div>
              </div>
            </div>

            <div className="flex-1 max-w-md">
              <div className="flex items-center justify-between text-[13px] text-white/70 mb-2 font-medium">
                <span>33 ★ to Coastal Regular</span>
                <span>{nextLevelStars} ★</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#1A2A42] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#B8965A] to-[#EBD5A2]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex gap-3 mt-4 justify-end">
                <div className="flex items-center gap-1.5 text-[10px] bg-[#1A2A42] border border-white/5 rounded-full px-3 py-1.5 text-white/70 font-medium">
                  <Clock className="w-3 h-3 text-[#C9A04A]" /> Ends in 87 days
                </div>
                <div className="flex items-center gap-1.5 text-[10px] bg-[#1A2A42] border border-white/5 rounded-full px-3 py-1.5 text-white/70 font-medium">
                  <RefreshCcw className="w-3 h-3 text-[#C9A04A]" /> Resets each
                  season
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Two-column: Levels + Earn */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* The 7 Levels */}
          <div>
            <div className="mb-5 space-y-2">
              <h3 className="text-[20px] text-[#1B2A41] font-bold">The 7 Levels</h3>
              <p className="text-[14px] text-[#5E6470]">
                tap a level for perks
              </p>
            </div>
            <div className="space-y-3">
              {levels.map((lvl) => (
               <div
                  key={lvl.id}
                  onClick={() => setSelectedLevel(lvl)}
                  className={`flex items-center justify-between rounded-[24px] p-5 border cursor-pointer transition-all duration-300 ${
                    lvl.isCurrent || lvl.isTop
                      ? "bg-[#1B2A41] text-white border-transparent shadow-md"
                      : "bg-white border-[#1B2A41]/5 text-[#1B2A41] shadow-sm hover:shadow-md"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex items-center justify-center w-8.5 h-8.5 rounded-full shrink-0 ${
                      lvl.isCurrent || lvl.isTop ? "bg-white/5" : lvl.iconBg
                      }`}
                    >
                      <span className={lvl.iconColor}>{lvl.icon}</span>
                    </div>
                    <div>
                      <div className="text-[15px] font-bold flex items-center gap-2 leading-tight">
                        {lvl.id} - {lvl.name}
                        {lvl.isCurrent && (
                          <span className="text-[9px] bg-[#C9A04A] text-[#1B2A41] rounded-full px-2 py-0.5 font-bold tracking-wider">
                            YOU
                          </span>
                        )}
                      </div>
                      <div
                        className={`text-[11.5px] mt-1 ${
                          lvl.isCurrent || lvl.isTop
                            ? "text-white/60"
                            : "text-[#5E6470]"
                        }`}
                      >
                        {lvl.desc}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`text-[11px] font-bold rounded-full px-2.5 py-1 shrink-0 ${lvl.starColor} ${lvl.starBg}`}
                  >
                    {lvl.stars} ★
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* How to Earn Stars */}
          <div>
            <div className="mb-5 space-y-2">
              <h3 className="text-[20px] text-[#1B2A41] font-bold">
                How to Earn Stars
              </h3>
              <p className="text-[14px] text-[#5E6470]">
                Do more, climb faster. Stars reset every season.
              </p>
            </div>
            <div className="space-y-3">
              {earnItems.map((item, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between rounded-[24px] p-5 border transition-all duration-300 ${
                    item.highlight
                      ? "bg-[#1B2A41] text-white border-transparent shadow-md"
                      : "bg-white border-[#1B2A41]/5 text-[#1B2A41] shadow-sm hover:shadow-md"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex items-center justify-center w-8.5 h-8.5 rounded-full shrink-0 ${
                        item.highlight ? "bg-white/5" : item.iconBg
                      }`}
                    >
                      <span className={item.iconColor}>{item.icon}</span>
                    </div>
                    <div>
                      <div className="text-[15px] font-bold leading-tight">
                        {item.title}
                      </div>
                      <div
                        className={`text-[11.5px] mt-1 ${
                          item.highlight ? "text-white/60" : "text-[#5E6470]"
                        }`}
                      >
                        {item.desc}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`text-[11px] font-bold shrink-0 ${
                      item.highlight ? "text-[#C9A04A]" : item.rewardColor
                    }`}
                  >
                    {item.reward}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Referral */}
        <div className="mt-10 rounded-[24px] bg-[#1B2A41] text-white p-8 flex flex-col md:flex-row md:items-center gap-8 justify-between shadow-sm border border-white/5">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-[14px] text-white/80 font-semibold mb-4">
              <div className="w-8.5 h-8.5 rounded-full bg-white/10 flex items-center justify-center border border-white/5 shrink-0">
                <Copy className="w-4 h-4 text-[#C9A04A]" />
              </div>
              Your referral code
            </div>
            {isReferralLoading ? (
              <div className="bg-[#0A111C] border border-white/5 rounded-xl px-5 py-3.5 text-white/40 text-[13px] max-w-[280px] animate-pulse">
                Loading your code…
              </div>
            ) : referralError ? (
              <div className="space-y-2 max-w-[320px]">
                <div className="bg-[#0A111C] border border-white/5 rounded-xl px-5 py-3.5 text-[#F87171] text-[13px]">
                  {referralError}
                </div>
                <button
                  onClick={refetchReferral}
                  className="text-[11px] font-semibold text-[#C9A04A] hover:underline cursor-pointer"
                >
                  Try again
                </button>
              </div>
            ) : !referral?.referral_code ? (
              <div className="bg-[#0A111C] border border-white/5 rounded-xl px-5 py-3.5 text-white/40 text-[13px] max-w-[280px]">
                No referral code available yet.
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="bg-[#0A111C] border border-white/5 rounded-xl px-5 py-3.5 tracking-[0.25em] text-[#C9A04A] font-bold text-[13px] flex-1 max-w-[280px]">
                  {referral.referral_code}
                </div>
                <button
                  onClick={handleCopy}
                  className="h-[52px] w-[52px] rounded-xl bg-[#C9A04A] hover:bg-[#a8873f] transition-colors text-[#1B2A41] flex items-center justify-center shadow-md cursor-pointer shrink-0"
                >
                  {copied ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <Copy className="w-5 h-5" />
                  )}
                </button>
              </div>
            )}
          </div>
          <div className="flex-1 text-[11.5px] text-white/60 space-y-2 border-l border-white/10 pl-8">
            <p className="text-[13px] text-white/90 font-medium leading-relaxed">
              Share it — when a friend you refer{" "}
              <span className="font-bold text-white">
                books & completes a stay
              </span>{" "}
              you earn <span className="text-[#C9A04A] font-bold">+15★</span>.
            </p>
            <p className="text-[13px] text-white/90 font-medium leading-relaxed">
              Refer an{" "}
              <span className="font-bold text-white">owner who lists</span> and
              earn <span className="text-[#C9A04A] font-bold">+50★</span>.
            </p>
           <p className="text-[10px] text-white/40 pt-2 uppercase tracking-wider">
              * No stars for signups alone. Credits apply only after property
              check-in.
            </p>
          </div>
        </div>
      </div>

      {/* Level Detail Modal */}
      {selectedLevel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in"
          onClick={() => setSelectedLevel(null)}
        >
          <div
            className="bg-white rounded-[28px] max-w-md w-full p-6 relative shadow-[0_12px_40px_rgba(0,0,0,0.06)] border border-gray-100 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedLevel(null)}
              className="absolute top-5 right-5 w-8.5 h-8.5 rounded-full bg-[#F4EBE1] flex items-center justify-center text-[#5E6470] hover:bg-gray-200 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-3 mb-5">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                  selectedLevel.isCurrent || selectedLevel.isTop
                    ? "bg-[#1B2A41]"
                    : "bg-[#F4EBE1]"
                }`}
              >
                <span
                  className={
                    selectedLevel.isCurrent || selectedLevel.isTop
                      ? selectedLevel.iconColor
                      : "text-[#1B2A41]"
                  }
                >
                  {selectedLevel.icon}
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-[17px] font-bold text-[#1B2A41] leading-tight">
                    {selectedLevel.name}
                  </h3>
                  {selectedLevel.isCurrent && (
                    <span className="text-[9px] bg-[#C9A04A] text-[#1B2A41] rounded-full px-2 py-0.5 font-bold tracking-wider">
                      YOU
                    </span>
                  )}
                </div>
                <p className="text-[12.5px] text-[#C9A04A] font-semibold mt-0.5">
                  {selectedLevel.stars <= currentStars
                    ? "Unlocked"
                    : `${selectedLevel.stars} ★ to unlock`}
                </p>
              </div>
            </div>

            {/* Progress */}
            {selectedLevel.stars > currentStars ? (
              <div className="mb-5">
                <div className="flex items-center justify-between text-[11.5px] text-[#5E6470] mb-2 font-medium">
                  <span>
                    {selectedLevel.stars - currentStars} ★ more to unlock
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#F4EBE1] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#B8965A] to-[#EBD5A2]"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          (currentStars / selectedLevel.stars) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="mb-5 bg-[#1B2A41]/5 rounded-xl px-4 py-2.5 text-[11.5px] font-semibold text-[#1B2A41]">
                You&apos;ve unlocked this level 🎉
              </div>
            )}

            {/* Perks */}
            <h4 className="text-[13px] font-bold text-[#1B2A41] mb-3">
              Season Perks
            </h4>
            <div className="space-y-2.5 mb-5">
              {selectedLevel.perks.map((perk, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-[#C9A04A]/15 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-[#C9A04A]" />
                  </div>
                  <p className="text-[12.5px] text-[#1B2A41] font-medium leading-relaxed">
                    {perk}
                  </p>
                </div>
              ))}
            </div>

            {/* Reward */}
            <div className="rounded-2xl bg-[#1B2A41] px-5 py-4">
              <p className="text-[10px] text-[#C9A04A] font-bold uppercase tracking-widest mb-1.5">
                Your Unlock Reward
              </p>
              <p className="text-white font-bold text-[14px] leading-snug">
                {selectedLevel.reward}
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}