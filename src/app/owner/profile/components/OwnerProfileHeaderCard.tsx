"use client";

import { BadgeCheck, Camera, Home } from "lucide-react";
import { MdVerified } from "react-icons/md";

interface OwnerProfileHeaderCardProps {
  name: string;
  avatarUrl: string;
  email: string;
  onEditProfile?: () => void;
}

export default function OwnerProfileHeaderCard({
  name,
  avatarUrl,
  email,
  onEditProfile,
}: OwnerProfileHeaderCardProps) {
  return (
    <div className=" rounded-2xl border border-[#EDEBE6] p-5">
      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={onEditProfile}
          className="relative w-20 h-20 shrink-0 cursor-pointer"
          aria-label="Edit profile"
        >
          <img
            src={avatarUrl}
            alt={name}
            className="w-20 h-20 rounded-full object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/images/profileInfo.jpg";
            }}
          />
          <span
            className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#1B2A41] flex items-center justify-center border-2 border-white shadow-sm"
          >
            <Camera className="w-3 h-3 text-white" />
          </span>
        </button>

        <div className="flex flex-col flex-1 min-w-0 pt-1">
  <div className="flex items-center gap-1.5">
    <h1 className="text-[#1A2B48] font-bold text-lg">{name}</h1>

    <div className="flex items-center justify-center bg-[#C5A572] rounded-full p-1">
      <MdVerified className="w-3.5 h-3.5 text-white" />
    </div>
  </div>

  <span className="text-[#6B7280] text-xs font-medium">{email}</span>

  <button
    onClick={onEditProfile}
    className="mt-1 w-fit text-[#C5A059] text-xs 
    font-semibold underline cursor-pointer"
  >
    Edit Profile
  </button>
</div>
      </div>

     <div className="flex items-center justify-center gap-1.5 mt-3
      max-w-fit rounded-md bg-[#E8F5E9] px-3 py-2">
  <Home className="w-3.5 h-3.5 text-[#2E7D32]" />
  <span className="text-xs font-medium text-[#2E7D32]">
    Property Owner
  </span>
</div>
    </div>
  );
}
