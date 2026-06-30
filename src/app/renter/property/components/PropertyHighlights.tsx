import {
  Wifi,
  Waves,
  Star,
  Dumbbell,
  Car,
  UtensilsCrossed,
  Wind,
} from "lucide-react";
import { MdLockOutline } from "react-icons/md";

import type { PropertyHighlight } from "@/src/types/property";

const iconWrapper =
  "flex h-10 w-10 items-center justify-center ";

const ICON_MAP: Record<string, React.ReactNode> = {
  lock: (
    <div className={`${iconWrapper} rounded-lg bg-[#C9A04A1A]`}>
      <MdLockOutline size={20} className="text-[#C9A04A]" />
    </div>
  ),
  wifi: (
    <div className={iconWrapper}>
      <Wifi size={20} className="text-gray-500" />
    </div>
  ),
  waves: (
    <div className={iconWrapper}>
      <Waves size={20} className="text-gray-500" />
    </div>
  ),
  star: (
    <div className={iconWrapper}>
      <Star size={20} className="text-[#C9A04A]" />
    </div>
  ),
  gym: (
    <div className={iconWrapper}>
      <Dumbbell size={20} className="text-[#C9A04A]" />
    </div>
  ),
  car: (
    <div className={iconWrapper}>
      <Car size={20} className="text-[#C9A04A]" />
    </div>
  ),
  food: (
    <div className={iconWrapper}>
      <UtensilsCrossed size={20} className="text-[#C9A04A]" />
    </div>
  ),
  ac: (
    <div className={iconWrapper}>
      <Wind size={20} className="text-[#C9A04A]" />
    </div>
  ),
};

interface PropertyHighlightsProps {
  highlights: PropertyHighlight[];
}

export function PropertyHighlights({
  highlights,
}: PropertyHighlightsProps) {
  if (!highlights.length) return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-4 rounded-2xl px-3 sm:px-5 py-4">
      {highlights.map((h, i) => (
<div
  key={h.id}
  className={`flex items-center px-3 sm:px-6 py-2.5 sm:py-3 ${
    i === 0 ? "border border-[#C9A04A] rounded-lg" : ""
  }`}
>          {i > 0 && (
            <span className="mx-5 hidden h-10 w-px bg-gray-200 sm:block" />
          )}

          <div className="flex items-center gap-3">
           <span
  className={`flex h-10 w-10 items-center justify-center rounded-lg ${
    i === 0 ? "bg-[#C9A04A1A]" : ""
  }`}
>
  {ICON_MAP[h.icon]}
</span>

            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-[#1A1A1A]">
                {h.title}
              </p>

              {h.subtitle && (
                <p className="text-xs text-[#5E6470]">
                  {h.subtitle}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}