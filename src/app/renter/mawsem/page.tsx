"use client";

import { useMemo, useState } from "react";
import {
  Star,
  Copy,
  Check,
  X,
  User,
  ArrowRight,
  Home,
  Building,
  RefreshCcw,
  Award,
  Clock,
  Waves,
  ClipboardCheck,
  Moon,
  Share2,
} from "lucide-react";
import { MdVerifiedUser } from "react-icons/md";
import { BsCalendarMinus } from "react-icons/bs";
import { FaArrowUpLong } from "react-icons/fa6";

import { FaInstagram } from "react-icons/fa";
import Navbar from "@/src/components/shared/Navbar";
import { useReferral } from "@/src/features/hooks/useReferral";
import { useMawsemLevels } from "@/src/features/hooks/useMawsemLevels";
import { useMawsemProfile } from "@/src/features/hooks/useMawsemProfile";
import { useMawsemSeason } from "@/src/features/hooks/useMawsemSeason";
import { useMawsemPerks } from "@/src/features/hooks/useMawsemPerks";
import { FaUserFriends , FaRegBell } from "react-icons/fa";
import { CiStar } from "react-icons/ci";
import { GoSync } from "react-icons/go";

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
  reward: string;
};

const staticLevels: Level[] = [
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
    reward: "Free Weekend Stay + VIP Party Invite",
  },
];

type EarnStarsItem = {
  id: string;
  icon: React.ReactNode;
  iconColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
  stars: string;
};

const howToEarnStars: EarnStarsItem[] = [
  {
    id: "verify-identity",
    icon: <MdVerifiedUser className="w-4.5 h-4.5" />,
    iconColor: "text-[#16A34ADB]",
    iconBg: "bg-[#F0FDFA]",
    title: "Verify your identity",
    subtitle: "One-time · ID + live selfie",
    stars: "+5",
  },
  {
    id: "first-booking",
    icon: <BsCalendarMinus  className="w-4.5 h-4.5" />,
    iconColor: "text-[#2563EB]",
    iconBg: "bg-[#EFF6FF]",
    title: "Complete first booking",
    subtitle: "One-time · must check in",
    stars: "+10",
  },
  {
    id: "refer-friend",
    icon: <FaUserFriends  className="w-4.5 h-4.5" />,
    iconColor: "text-[#C5A572]",
    iconBg: "bg-[#FFF7ED]",
    title: "Refer a friend who stays",
    subtitle: "Per friend, must complete a stay",
    stars: "+15",
  },
  {
    id: "arrival-checklist",
    icon: <ClipboardCheck className="w-4.5 h-4.5" />,
    iconColor: "text-[#059669]",
    iconBg: "bg-[#ECFDF5]",
    title: "Complete arrival checklist",
    subtitle: "Per stay",
    stars: "+5",
  },
  {
    id: "review-with-photo",
    icon: <CiStar  className="w-4.5 h-4.5 " />,
    iconColor: "text-[#CA8A04]",
    iconBg: "bg-[#FEFCE8]",
    title: "Review with text + photo",
    subtitle: "Per stay · both required",
    stars: "+8",
  },
  {
    id: "share-instagram",
    icon: <FaInstagram className="w-4 h-4" />,
    iconColor: "text-[#DB2777]",
    iconBg: "bg-[#FCE7F3]",
    title: "Share on IG Stories (@sahelyeg)",
    subtitle: "Per stay · keep up 24h+",
    stars: "+3",
  },
  {
    id: "concierge-service",
    icon: <FaRegBell  className="w-4.5 h-4.5" />,
    iconColor: "text-[#4F46E5]",
    iconBg: "bg-[#EEF2FF]",
    title: "Book a concierge service",
    subtitle: "Per service",
    stars: "+3",
  },
  {
    id: "off-peak-stay",
    icon: <FaArrowUpLong  className="w-4.5 h-4.5" />,
    iconColor: "text-[#16A34A]",
    iconBg: "bg-[#F0FDF4'",
    title: "Stay 3+ nights or book off-peak",
    subtitle: "Bonus per stay (each)",
    stars: "+15",
  },
   {
    id: "come back",
    icon: <GoSync  className="w-4.5 h-4.5" />,
    iconColor: "text-[#D97706]",
    iconBg: "bg-[#FFFBEB]",
    title: "Come back · 2nd / 3rd+ booking",
    subtitle: "Loyalty bonus",
    stars: "+10-15",
  },
  {
    id: "refer-owner",
    icon: <Home className="w-4.5 h-4.5" />,
    iconColor: "text-[#C5A572]",
    iconBg: "bg-[#C5A5723B]",
    title: "Refer an owner who lists",
    subtitle: "Once, life-time",
    stars: "+50",
  },
];

export default function AlMawsemPage() {
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const { referral, isLoading: isReferralLoading, error: referralError, refetch: refetchReferral } = useReferral();

  const inviteLink = useMemo(() => {
    if (!referral?.referral_code) return "";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/signup?ref=${encodeURIComponent(referral.referral_code)}`;
  }, [referral]);

  const handleCopy = () => {
    if (!referral?.referral_code) return;
    navigator.clipboard.writeText(referral.referral_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleShare = async () => {
    if (!referral?.referral_code || !inviteLink) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Join me on Sahely",
          text: "Experience luxury rentals in North Coast with Sahely! Sign up using my referral link:",
          url: inviteLink,
        });
      } catch {
        // User cancelled share dialog or share failed silently
      }
    } else {
      try {
        await navigator.clipboard.writeText(inviteLink);
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 1500);
      } catch {
        // Fallback
      }
    }
  };
  const { levels: apiLevels } = useMawsemLevels();
  const {
    profile,
    isLoading: isProfileLoading,
    error: profileError,
  } = useMawsemProfile();
  const {
    season,
    isLoading: isSeasonLoading,
    error: seasonError,
  } = useMawsemSeason();
  const {
    perks,
    isLoading: isPerksLoading,
    error: perksError,
  } = useMawsemPerks();

  const levels: Level[] = useMemo(() => {
    const merged = !apiLevels.length
      ? staticLevels
      : staticLevels.map((lvl) => {
          const apiLevel = apiLevels.find((l) => l.level === lvl.id);
          if (!apiLevel) return lvl;
          return {
            ...lvl,
            id: apiLevel.level,
            name: apiLevel.name,
            stars: apiLevel.threshold,
          };
        });

    if (!profile) return merged;
    return merged.map((lvl) => ({ ...lvl, isCurrent: lvl.id === profile.level }));
  }, [apiLevels, profile]);

  const currentLevelName = useMemo(
    () => levels.find((lvl) => lvl.id === profile?.level)?.name,
    [levels, profile]
  );
  const nextLevelName = useMemo(
    () => levels.find((lvl) => lvl.id === (profile?.level ?? 0) + 1)?.name,
    [levels, profile]
  );

  const currentStars = profile?.stars ?? 0;
  const nextLevelStars = profile?.next_threshold ?? 0;
  // The threshold the current level itself unlocked at — the progress bar
  // must measure how far the renter has moved *within this level's own
  // span* (currentLevelThreshold -> nextLevelStars), not stars-from-zero
  // over the next level's absolute threshold, or the fill is always far
  // larger than it should be for anyone past level 1.
  const currentLevelThreshold = useMemo(
    () => levels.find((lvl) => lvl.id === profile?.level)?.stars ?? 0,
    [levels, profile]
  );
  const levelSpan = nextLevelStars - currentLevelThreshold;
  const progressPct = levelSpan > 0
    ? Math.min(100, Math.max(0, Math.round(((currentStars - currentLevelThreshold) / levelSpan) * 100)))
    : 0;
  // Loading is shown inline per-field ("…"), but the error is shown exactly
  // once (see the banner below the season line) instead of repeating the
  // same raw error string across five separate number/label slots.
  const profileLoadingText = isProfileLoading ? "…" : null;

  // Only `message` is a confirmed field on the season response — display it
  // verbatim rather than inventing labels for a shape the backend hasn't sent.
  const seasonStatusText = isSeasonLoading
    ? "…"
    : seasonError
    ? seasonError
    : season?.message ?? "";

  // GET /mawsem/perks only returns the caller's current-level perks, so it
  // only applies when the level open in the modal matches that level.
  const isCurrentLevelPerks =
    !!selectedLevel && !!perks && selectedLevel.id === perks.level;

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
              <div className="flex items-center gap-3 text-[#C9A04A]  font-serif text-2xl tracking-[0.15em] uppercase mb-1">
                AL MAWSEM
              </div>
              <p className="text-white/60 text-[14px] font-medium tracking-wide">
                {seasonStatusText}
              </p>
              {profileError && (
                <p className="text-[#F87171] text-[12px] font-medium mt-1">
                  {profileError}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3 text-right">
              <div className="text-[2.5rem] font-bold text-[#C9A04A] leading-none">
                {profileLoadingText ?? currentStars}
              </div>
              <div className="text-left">
                <div className="text-[14px] font-semibold text-white/90">
                  Sahel Stars
                </div>
                <div className="text-[10px] text-[#C9A04A] mt-0.5">
               ★ Current Balance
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
                  {profileLoadingText ?? (profile ? `LEVEL ${profile.level} OF 7` : "Not enrolled yet")}
                </div>
                <div className="text-2xl font-bold text-white mb-3">
                  {profileLoadingText ?? (profile ? currentLevelName : "Join Al Mawsem")}
                </div>
              </div>
            </div>

            <div className="flex-1 max-w-md">
              <div className="flex items-center justify-between text-[13px] text-white/70 mb-2 font-medium">
                <span>
                  {profileLoadingText ??
                    (profile ? `${profile.stars_to_next} ★ to ${nextLevelName}` : "Book a stay to start earning stars")}
                </span>
                <span>{profileLoadingText ?? `${nextLevelStars} ★`}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#1A2A42] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#B8965A] to-[#EBD5A2]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex gap-3 mt-4 justify-end">
                <div className="flex items-center gap-1.5 text-[10px] bg-[#1A2A42] border border-white/5 rounded-full px-3 py-1.5 text-white/70 font-medium">
                  <Clock className="w-3 h-3 text-[#C9A04A]" /> {seasonStatusText}
                </div>
                <div className="flex items-center gap-1.5 text-[10px] bg-[#1A2A42] border border-white/5 rounded-full px-3 py-1.5 text-white/70 font-medium">
                  <RefreshCcw className="w-3 h-3 text-[#C9A04A]" /> Resets each
                  season
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* The 7 Levels + How to Earn Stars */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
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

          {/* How to Earn Stars — static program rules; no backend endpoint
              for this exists anywhere in the app (see howToEarnStars above),
              so this list is not wired to any hook/API. */}
          <div >
            <div className="mb-5 space-y-1">
              <h3 className="text-[20px] text-[#1B2A41] font-bold">How to Earn Stars</h3>
              <p className="text-[12px] text-[#94A3B8]">
Do more, climb faster. Stars reset every season.           
   </p>
            </div>
            <div className="bg-white rounded-[24px] border border-[#FFFFFF80] shadow-sm p-5 backdrop-blur-xl">
              {howToEarnStars.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`flex items-center justify-center w-9 h-9 rounded-full shrink-0 ${item.iconBg}`}
                    >
                      <span className={item.iconColor}>{item.icon}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-[#1E293B] leading-tight truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[#64748B] mt-0.5">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] font-bold rounded-full px-2.5 py-1 shrink-0 text-[#C9A04A] ">
                    {item.stars} ★
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Referral */}
        <div className="mt-10 rounded-[24px] bg-[#1B2A41] text-white p-8 flex flex-col md:flex-row
         md:items-center gap-8 justify-between shadow-sm border border-white/5">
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
              <div className="flex flex-wrap items-center gap-3">
                <div className="bg-[#0A111C] border border-white/5 rounded-xl px-5 py-3.5 tracking-[0.25em] text-[#C9A04A] font-bold text-[13px] flex-1 min-w-[160px] max-w-[280px]">
                  {referral.referral_code}
                </div>
                <button
                  onClick={handleCopy}
                  title="Copy Referral Code"
                  className="h-[52px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-[#C9A04A] border border-white/10 flex items-center justify-center gap-1.5 shadow-md cursor-pointer shrink-0 font-medium text-xs"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Code</span>
                    </>
                  )}
                </button>
                <button
                  onClick={handleShare}
                  title="Share Invite Link"
                  className="h-[52px] px-4 rounded-xl bg-[#C9A04A] hover:bg-[#a8873f] transition-colors text-[#1B2A41] flex items-center justify-center gap-1.5 shadow-md cursor-pointer shrink-0 font-bold text-xs"
                >
                  {linkCopied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      <span>Share Link</span>
                    </>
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
                      // Same span-relative math as the hero card's progress
                      // bar: how far from the current level's own threshold
                      // toward the selected level, not stars-from-zero.
                      width: `${(() => {
                        const span = selectedLevel.stars - currentLevelThreshold;
                        if (span <= 0) return 0;
                        return Math.min(
                          100,
                          Math.max(0, Math.round(((currentStars - currentLevelThreshold) / span) * 100))
                        );
                      })()}%`,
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
              {isPerksLoading ? (
                <p className="text-[12.5px] text-[#1B2A41]/60 font-medium">
                  Loading perks…
                </p>
              ) : perksError ? (
                <p className="text-[12.5px] text-red-500 font-medium">
                  {perksError}
                </p>
              ) : !isCurrentLevelPerks || perks!.perks.length === 0 ? (
                <p className="text-[12.5px] text-[#1B2A41]/60 font-medium">
                  No perks available for this level.
                </p>
              ) : (
                perks!.perks.map((perk, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-[#C9A04A]/15 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-[#C9A04A]" />
                    </div>
                    <p className="text-[12.5px] text-[#1B2A41] font-medium leading-relaxed">
                      {perk}
                    </p>
                  </div>
                ))
              )}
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