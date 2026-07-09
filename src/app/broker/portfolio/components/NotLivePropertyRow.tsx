"use client";

import { useRouter } from "next/navigation";
import type { BrokerPortfolioProperty } from "@/src/types/broker";
import { StatusBadge } from "./StatusBadge";

export function NotLivePropertyRow({ property }: { property: BrokerPortfolioProperty }) {
  const router = useRouter();

  const subtitle = [
    property.ownerName ? `Owner ${property.ownerName}` : null,
    property.statusNote,

  ]
    .filter(Boolean)
    .join(" · ");

  const isIssue = property.status === "issue";

  return (
    <div
      onClick={isIssue ? () => router.push("/broker/portfolio/issues") : undefined}
      className={`flex items-center gap-4 py-3.5 border-b border-gray-50 last:border-0 ${
        property.status === "cancelled" ? "opacity-60" : ""
      } ${isIssue ? "cursor-pointer" : ""}`}
    >
      <img
        src={property.image}
        alt={property.title}
        className="w-11 h-11 rounded-lg object-cover shrink-0"
      />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[#041539] truncate">{property.title}</p>

        {subtitle && (
          <p
            className={`text-xs mt-0.5 truncate ${
              property.status === "issue"
                ? "text-[#BA1A1A]"
                : property.status === "cancelled"
                ? "text-[#45464E] "
                : "text-[#45464E]"
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
      <StatusBadge status={property.status} />
      
    </div>
  );
}
