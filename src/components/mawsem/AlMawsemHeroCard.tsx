"use client";

import React from "react";
import { Waves } from "lucide-react";
import { MawsemProfile } from "@/src/types/mawsem";

interface AlMawsemHeroCardProps {
  profile: MawsemProfile | null;
  profileLoadingText: string | null;
  profileError: string | null;
  currentStars: number;
  currentLevelName: string | undefined;
  nextLevelName: string | undefined;
  nextLevelStars: number;
  progressPct: number;
}

export const MawsemSilhouetteBg: React.FC = () => {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none select-none object-cover"
      viewBox="0 0 1200 360"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Base dark navy sky gradient */}
        <linearGradient id="mawsemSkyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0B1626" />
          <stop offset="50%" stopColor="#101F35" />
          <stop offset="100%" stopColor="#0D1A2E" />
        </linearGradient>

        {/* Setting sun glow */}
        <radialGradient id="mawsemSunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="35%" stopColor="#89B4E8" stopOpacity="0.08" />
          <stop offset="70%" stopColor="#25446E" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#0D1A2E" stopOpacity="0" />
        </radialGradient>

        {/* Sea horizon shimmer gradient */}
        <linearGradient id="mawsemSeaGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#08111D" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#0C1B2E" stopOpacity="0.95" />
          <stop offset="65%" stopColor="#172F4E" stopOpacity="0.8" />
          <stop offset="85%" stopColor="#0B1626" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#08101C" stopOpacity="0.95" />
        </linearGradient>

        {/* Sand / Shore gradient */}
        <linearGradient id="mawsemShoreGrad" x1="0%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#070E18" stopOpacity="0.92" />
          <stop offset="60%" stopColor="#091422" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#060C14" stopOpacity="0.98" />
        </linearGradient>
      </defs>

      {/* Sky Background */}
      <rect width="1200" height="360" fill="url(#mawsemSkyGrad)" />

      {/* Setting Sun Glow & Disc */}
      <circle cx="720" cy="205" r="110" fill="url(#mawsemSunGlow)" />
      <circle cx="720" cy="205" r="36" fill="#FFFFFF" fillOpacity="0.07" />
      <circle cx="720" cy="205" r="28" fill="#FFFFFF" fillOpacity="0.05" />

      {/* Flying Birds in Sky */}
      <g opacity="0.32" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" fill="none">
        {/* Bird 1 */}
        <path d="M685 125 Q690 120 695 124 Q700 120 705 125" />
        {/* Bird 2 */}
        <path d="M745 138 Q749 134 753 137 Q757 134 761 138" />
        {/* Bird 3 */}
        <path d="M660 148 Q663 145 666 147 Q669 145 672 148" />
      </g>

      {/* Distant Sea Body & Horizon */}
      <path
        d="M0 205 H1200 V290 C1000 290 850 285 700 285 C550 285 300 290 0 290 Z"
        fill="url(#mawsemSeaGrad)"
      />
      {/* Horizon line */}
      <line x1="0" y1="205" x2="1200" y2="205" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1" />

      {/* Subtle sea ripples under sun */}
      <g stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="1" strokeLinecap="round">
        <line x1="680" y1="213" x2="760" y2="213" />
        <line x1="695" y1="220" x2="745" y2="220" />
        <line x1="660" y1="227" x2="780" y2="227" strokeOpacity="0.05" />
        <line x1="710" y1="235" x2="735" y2="235" strokeOpacity="0.06" />
      </g>

      {/* Distant Sailboat on the Horizon */}
      <g opacity="0.4" fill="#060D17">
        {/* Boat hull */}
        <path d="M618 205 C620 207 628 207 632 205 L630 203 H620 Z" />
        {/* Mast */}
        <line x1="625" y1="192" x2="625" y2="204" stroke="#060D17" strokeWidth="1.2" />
        {/* Main sail */}
        <path d="M625 193 L625 203 L631 202 Z" />
        {/* Jib sail */}
        <path d="M624 195 L624 203 L619 203 Z" />
      </g>

      {/* Background Palm Tree (Softer Opacity for Depth) */}
      <g opacity="0.35" fill="#0C1B2F">
        {/* Background Trunk */}
        <path d="M220 250 Q235 150 245 80 Q249 80 246 150 Q238 220 230 260 Z" />
        {/* Background Fronds */}
        <path d="M245 80 Q215 50 170 65 Q210 75 245 80 Z" />
        <path d="M245 80 Q230 35 210 20 Q235 45 245 80 Z" />
        <path d="M245 80 Q265 30 300 25 Q275 50 245 80 Z" />
        <path d="M245 80 Q285 55 320 80 Q280 85 245 80 Z" />
        <path d="M245 80 Q270 95 295 125 Q265 105 245 80 Z" />
      </g>

      {/* Beach Shoreline / Dune Silhouette */}
      <path
        d="M0 220 Q160 215 280 230 Q420 248 540 255 Q720 265 920 270 Q1060 275 1200 275 V360 H0 Z"
        fill="url(#mawsemShoreGrad)"
      />

      {/* Beach Umbrella & Lounge Silhouette on the Shore */}
      <g opacity="0.45" fill="#060D17" stroke="#060D17">
        {/* Umbrella Pole */}
        <line x1="430" y1="230" x2="435" y2="250" strokeWidth="1.5" strokeLinecap="round" />
        {/* Umbrella Canopy */}
        <path d="M415 233 Q430 220 446 231 Q430 230 415 233 Z" strokeWidth="0.5" />
        {/* Beach Lounger */}
        <path d="M442 248 L452 245 L458 249" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      </g>

      {/* Foreground Palm Trees */}
      <g opacity="0.8" fill="#060D16">
        {/* Main Palm Tree 1 (Left-Center) */}
        {/* Trunk */}
        <path d="M295 270 Q310 180 300 90 Q305 90 307 180 Q317 240 310 275 Z" />
        {/* Fronds radiating out */}
        <path d="M300 90 Q260 55 205 75 Q255 85 300 90 Z" />
        <path d="M300 90 Q275 35 245 20 Q275 48 300 90 Z" />
        <path d="M300 90 Q310 20 335 12 Q325 45 300 90 Z" />
        <path d="M300 90 Q345 30 380 40 Q345 60 300 90 Z" />
        <path d="M300 90 Q365 70 410 100 Q360 100 300 90 Z" />
        <path d="M300 90 Q350 115 385 155 Q340 130 300 90 Z" />
        <path d="M300 90 Q315 130 330 170 Q305 140 300 90 Z" />
        <path d="M300 90 Q260 110 225 135 Q265 115 300 90 Z" />

        {/* Main Palm Tree 2 (Leaning Left) */}
        {/* Trunk */}
        <path d="M365 275 Q380 200 360 120 Q364 120 376 200 Q382 250 378 280 Z" />
        {/* Fronds */}
        <path d="M360 120 Q325 80 280 95 Q325 110 360 120 Z" />
        <path d="M360 120 Q350 65 330 45 Q355 75 360 120 Z" />
        <path d="M360 120 Q390 60 425 65 Q395 90 360 120 Z" />
        <path d="M360 120 Q415 100 450 130 Q405 130 360 120 Z" />
        <path d="M360 120 Q395 150 420 190 Q385 160 360 120 Z" />
      </g>
    </svg>
  );
};

export const AlMawsemHeroCard: React.FC<AlMawsemHeroCardProps> = ({
  profile,
  profileLoadingText,
  profileError,
  currentStars,
  currentLevelName,
  nextLevelName,
  nextLevelStars,
  progressPct,
}) => {
  return (
    <div className="rounded-[24px] bg-[#0E1C30] text-white p-7 md:p-8 mb-10 relative overflow-hidden shadow-lg border border-white/5">
      {/* Option 2 Background Vector Silhouette Overlay */}
      <MawsemSilhouetteBg />

      {/* Card Content (Relative z-10 for interactivity and crisp typography) */}
      <div className="relative z-10 flex flex-col justify-between min-h-[220px]">
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[#C9A04A] font-serif text-2xl md:text-[26px] tracking-[0.16em] uppercase font-bold leading-none mb-1.5">
              AL MAWSEM
            </div>
            {profileError && (
              <p className="text-[#F87171] text-[12px] font-medium mt-1">
                {profileError}
              </p>
            )}
          </div>

          {/* Sahel Stars Balance */}
          <div className="flex items-center gap-3 text-right">
            <div className="text-[2.6rem] md:text-[3rem] font-bold text-[#C9A04A] leading-none tracking-tight font-sans">
              {profileLoadingText ?? currentStars}
            </div>
            <div className="text-left">
              <div className="text-[14px] md:text-[15px] font-semibold text-white/95 leading-tight">
                Sahel Stars
              </div>
              <div className="text-[10px] md:text-[11px] text-[#C9A04A] font-medium tracking-wide leading-tight mt-0.5">
                ★ Current Balance
              </div>
            </div>
          </div>
        </div>

        {/* Middle Row: Tier Level & Name */}
        <div className="mt-8 mb-6 flex items-center gap-4">
          <div className="w-13 h-13 md:w-14 md:h-14 rounded-2xl bg-[#13B4EB] flex items-center justify-center shadow-lg shrink-0">
            <Waves className="w-7 h-7 text-white opacity-95" />
          </div>
          <div>
            <div className="text-[10px] md:text-[11px] tracking-[0.12em] uppercase text-white/60 mb-0.5 font-bold">
              {profileLoadingText ??
                (profile ? `LEVEL ${profile.level} OF 7` : "Not enrolled yet")}
            </div>
            <div className="text-2xl md:text-[26px] font-bold text-white tracking-tight leading-tight">
              {profileLoadingText ??
                (profile ? currentLevelName : "Join Al Mawsem")}
            </div>
          </div>
        </div>

        {/* Bottom Section: Full Width Progress Bar & Next Level Target */}
        <div className="w-full">
          <div className="flex items-center justify-between text-[12.5px] md:text-[13.5px] text-white/80 mb-2 font-medium">
            <span>
              {profileLoadingText ??
                (profile
                  ? `${profile.stars_to_next} ★ to ${nextLevelName}`
                  : "Book a stay to start earning stars")}
            </span>
            <span>{profileLoadingText ?? `${nextLevelStars} ★`}</span>
          </div>

          {/* Full-width progress track */}
          <div className="w-full h-2 rounded-full bg-[#182942]/90 overflow-hidden shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#C9A04A] via-[#DFC176] to-[#F1DE9E] transition-all duration-500 shadow-sm"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlMawsemHeroCard;
