"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface PropertyDescriptionProps {
  description: string;
  maxLines?: number;
}

export function PropertyDescription({
  description,
  maxLines = 3,
}: PropertyDescriptionProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="space-y-2">

      <p
        className="text-sm leading-relaxed text-[#5E6470] transition-all"
        style={
          !expanded
            ? {
                display: "-webkit-box",
                WebkitLineClamp: maxLines,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }
            : undefined
        }
      >
        {description}
      </p>

      <button
        onClick={() => setExpanded((e) => !e)}
        className="flex items-center gap-1 text-xs  font-semibold text-[#C5A572] hover:text-[#b8935e]"
      >
        {expanded ? (
          <>
            Show less <ChevronUp size={13} />
          </>
        ) : (
          <>
            Show more <ChevronDown size={13} />
          </>
        )}
      </button>
    </div>
  );
}