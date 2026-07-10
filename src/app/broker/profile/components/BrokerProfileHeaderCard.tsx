"use client";

import { Award, Camera } from "lucide-react";
import { MdVerified } from "react-icons/md";
import { FaHome } from "react-icons/fa";

interface BrokerProfileHeaderCardProps {
  name: string;
  avatarUrl: string;
  email: string;
  tierLabel: string;
  onEditProfile?: () => void;
}

export default function BrokerProfileHeaderCard({
  name,
  avatarUrl,
  email,
  tierLabel,
  onEditProfile,
}: BrokerProfileHeaderCardProps) {
  return (
    <div className=" p-5 ">
      <div className="flex items-start gap-4">
        <div className="relative w-20 h-20 shrink-0">
          <img
            src={avatarUrl}
            alt={name}
            className="w-22 h-22 rounded-full object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/images/profileInfo.jpg";
            }}
          />
          <button
            type="button"
            onClick={onEditProfile}
            className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#1B2A41] flex items-center justify-center border-2 border-white cursor-pointer"
            aria-label="Change photo"
          >
            <Camera className="w-3 h-3 text-white" />
          </button>
        </div>

        <div className="flex flex-col flex-1 min-w-0 pt-1">
          <div className="flex items-center gap-1.5">
            <h1 className="text-[#1A2B48] font-bold text-lg">{name}</h1>
            <div className="flex items-center justify-center bg-[#C5A572] rounded-full p-1">
              <MdVerified className="w-3.5 h-3.5 text-white" />
            </div>
          </div>

          <span className="text-[#6B7280] text-xs font-medium">{email}</span>

          <button
            type="button"
            onClick={onEditProfile}
            className="mt-1 w-fit text-[#C5A059] text-xs font-semibold underline cursor-pointer"
          >
            Edit Profile
          </button>
        </div>
      </div>

      <div className="flex items-center justify-center gap-1.5 mt-9 max-w-fit
       rounded-md bg-[#C5A57233] px-3 py-2">
        <FaHome className="w-3.5 h-3.5 text-[#C5A572]" />
        <span className="text-xs font-medium text-[#C5A572]">{tierLabel}</span>
      </div>
    </div>
  );
}
