"use client";

import { FaInstagram, FaTiktok, FaFacebook } from "react-icons/fa";
import type { IconType } from "react-icons";

export interface SocialLinksProps {
  instagramUrl?: string;
  tiktokUrl?: string;
  facebookUrl?: string;
}

interface SocialPlatform {
  key: string;
  url?: string;
  label: string;
  Icon: IconType;
}

export default function SocialLinks({ instagramUrl, tiktokUrl, facebookUrl }: SocialLinksProps) {
  const platforms: SocialPlatform[] = [
    { key: "instagram", url: instagramUrl, label: "Instagram", Icon: FaInstagram },
    { key: "tiktok", url: tiktokUrl, label: "TikTok", Icon: FaTiktok },
    { key: "facebook", url: facebookUrl, label: "Facebook", Icon: FaFacebook },
  ];

  const activePlatforms = platforms.filter((platform) => platform.url);

  if (activePlatforms.length === 0) return null;

  return (
    <div className="flex items-center gap-2">
      {activePlatforms.map(({ key, url, label, Icon }) => (
        <a
          key={key}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="w-7 h-7 rounded-full bg-[#F4EBE1] flex items-center justify-center hover:bg-[#C5A572]/15 transition-colors"
        >
          <Icon className="w-3.5 h-3.5 text-[#C5A572]" />
        </a>
      ))}
    </div>
  );
}
