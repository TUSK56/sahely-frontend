"use client";

import { BadgeCheck, Camera, Mail, Phone } from "lucide-react";
import { FiInstagram } from "react-icons/fi";
import Button from "@/src/components/ui/Button";

interface ProfileHeaderCardProps {
  name: string;
  handle: string;
  bio?: string;
  email: string;
  phone: string;
  avatarUrl: string;
  instagramUrl?: string;
  onEditProfile?: () => void;
}

export default function ProfileHeaderCard({
  name,
  handle,
  bio = "No bio added yet.",
  email,
  phone,
  avatarUrl,
  instagramUrl,
  onEditProfile,
}: ProfileHeaderCardProps) {
  // Extract a display-friendly @username from the full instagram URL if present,
  // otherwise fall back to the account handle.
  const instagramDisplay = instagramUrl
    ? `@${instagramUrl.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/$/, "")}`
    : handle;

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] p-5 flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
      <div className="relative w-20 h-20 shrink-0">
        <img
          src={avatarUrl}
          alt={name}
          className="w-20 h-20 rounded-full object-cover"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/images/profileInfo.jpg";
          }}
        />
        <button
          className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#1B2A41] flex items-center justify-center border-2 border-white cursor-pointer"
          aria-label="Change photo"
        >
          <Camera className="w-3 h-3 text-white" />
        </button>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <h1 className="text-[#1A1A1A] font-bold text-lg mb-0">{name}</h1>
              <BadgeCheck className="w-5 h-5 text-[#C5A572] fill-[#C5A572]/15 shrink-0 " />
            </div>

          <Button
            variant="secondary"
            onClick={onEditProfile}
            className="hidden sm:inline-flex shrink-0 !px-4 !py-2 !text-xs border-[#C5A572]/40 text-[#1B2A41]"
          >
            Edit Profile
          </Button>
        </div>

        <p className="text-[#5E6470] text-xs leading-relaxed  max-w-md">
          {bio}
        </p>

        <div className="flex items-center gap-4 mt-3">
          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[#5E6470] hover:text-[#C5A572] transition-colors"
            >
              <FiInstagram className="w-3.5 h-3.5 text-[#C5A572]" />
              <span className="text-xs font-medium">{instagramDisplay}</span>
            </a>
          )}
          <div className="flex items-center gap-1.5 text-[#5E6470]">
            <Phone className="w-3.5 h-3.5 text-[#C5A572]" />
            <span className="text-xs font-medium">{phone}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#5E6470]">
            <Mail className="w-3.5 h-3.5 text-[#C5A572]" />
            <span className="text-xs font-medium">{email}</span>
          </div>
        </div>

        <Button
          variant="secondary"
          onClick={onEditProfile}
          className="sm:hidden w-full mt-4 !py-2 !text-xs border-[#C5A572]/40 text-[#1B2A41]"
        >
          Edit Profile
        </Button>
      </div>
    </div>
  );
}