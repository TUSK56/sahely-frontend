"use client";

import { BadgeCheck, Camera, Heart, Plus } from "lucide-react";
import Link from "next/link";
import SocialLinks from "./SocialLinks";
import { useTranslations } from "next-intl";

interface ProfileHeaderCardProps {
  name: string;
  handle: string;
  aboutYou?: string;
  email: string;
  phone: string;
  avatarUrl: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  facebookUrl?: string;
  onEditProfile?: () => void;
}

export default function ProfileHeaderCard({
  name,
  handle,
  aboutYou,
  avatarUrl,
  instagramUrl,
  tiktokUrl,
  facebookUrl,
  onEditProfile,
}: ProfileHeaderCardProps) {
  const hasSocialLinks = Boolean(instagramUrl || tiktokUrl || facebookUrl);
  const t = useTranslations("Profile");

return (
  <div className="space-y-4">
    {/* Header Card */}
    <div className="rounded-[24px] border border-[#EDEBE6] px-6 py-5">
      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={onEditProfile}
          className="relative h-20 w-20 shrink-0 cursor-pointer"
          aria-label={t("editProfile")}
        >
          <img
            src={avatarUrl}
            alt={name}
            className="h-20 w-20 rounded-full object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/images/profileInfo.jpg";
            }}
          />

          <span className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-white shadow-sm">
            <Camera className="h-3 w-3 " />
          </span>
        </button>

        <div className="flex-1 pt-2">
          <div className="flex items-center gap-1.5">
            <h1 className="text-[18px] font-semibold text-[#1A1A1A]">
              {name}
            </h1>

            <BadgeCheck className="h-4 w-4 fill-[#C5A572]/15 text-[#C5A572]" />
          </div>

          <p className="mt-0.5 text-[11px] text-[#9A9A9A]">
            {handle}
          </p>

          <button
            type="button"
            onClick={onEditProfile}
            className="mt-1 text-[12px] font-medium text-[#C5A572] underline cursor-pointer"
          >
            {t("editProfile")}
          </button>
        </div>
      </div>
    </div>

    {/* Bio Card */}
    <div className="rounded-[18px] border border-[#EDEBE6] bg-white px-5 py-4">
      <p className="max-w-xl text-[13px] leading-6 text-[#5E6470]">
        {aboutYou}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {hasSocialLinks ? (
          <SocialLinks
            instagramUrl={instagramUrl}
            tiktokUrl={tiktokUrl}
            facebookUrl={facebookUrl}
          />
        ) : (
          <button
            type="button"
            onClick={onEditProfile}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F0E2CF] bg-[#F8F1E8] px-3 py-1.5 text-[11px] font-medium text-[#C5A572]"
          >
            <Plus className="h-3 w-3" />
            {t("addSocial")}
          </button>
        )}
      </div>
    </div>
  </div>
)}
