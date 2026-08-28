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
      {property.image ? (
        <img
          src={property.image}
          alt={property.title}
          className="w-11 h-11 rounded-lg object-cover shrink-0"
        />
      ) : (
        <div className="w-11 h-11 rounded-lg bg-[#EAEAEA] flex items-center justify-center text-[#B8BCC4] shrink-0">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
      )}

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
