"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/src/lib/utils";

const AVATAR_COLORS = [
  "bg-[#1B2A41]",
  "bg-[#C5A572]",
  "bg-emerald-600",
  "bg-violet-600",
  "bg-rose-500",
];

function getAvatarColor(name: string): string {
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx] ?? "bg-[#1B2A41]";
}

const SIZE_CLASSES = {
  sm: { container: "h-7 w-7 text-xs", px: 28 },
  md: { container: "h-9 w-9 text-sm", px: 36 },
  lg: { container: "h-12 w-12 text-base", px: 48 },
};

interface UserAvatarProps {
  name: string;
  avatarUrl?: string;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}

export function UserAvatar({ name, avatarUrl, size = "md", className }: UserAvatarProps) {
  const [imgError, setImgError] = useState(false);
  const showInitials = !avatarUrl || imgError;
  const { container, px } = SIZE_CLASSES[size];

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full flex items-center justify-center",
        container,
        showInitials ? getAvatarColor(name) : "bg-gray-100",
        className
      )}
    >
      {showInitials ? (
        <span className="font-bold text-white leading-none">
          {name.charAt(0).toUpperCase()}
        </span>
      ) : (
        <Image
          src={avatarUrl!}
          alt={name}
          fill
          className="object-cover"
          sizes={`${px}px`}
          onError={() => setImgError(true)}
        />
      )}
    </div>
  );
}
