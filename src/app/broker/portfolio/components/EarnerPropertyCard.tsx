import { formatCurrency } from "@/src/lib/utils";
import type { BrokerPortfolioProperty } from "@/src/types/broker";
import { StatusBadge } from "./StatusBadge";

export function EarnerPropertyCard({ property }: { property: BrokerPortfolioProperty }) {
  const hasStats = property.bookings != null && property.commission != null;

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-[#EDEBE6] bg-white overflow-hidden">
      {property.image ? (
        <img
          src={property.image}
          alt={property.title}
          className="w-24 h-24 sm:w-25 sm:h-25 object-cover shrink-0 rounded-l-2xl"
        />
      ) : (
        <div className="w-24 h-24 sm:w-25 sm:h-25 bg-[#EAEAEA] flex items-center justify-center text-[#B8BCC4] shrink-0 rounded-l-2xl">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
      )}

  <div className="flex-1 min-w-0">
    <p className="truncate text-sm font-medium text-[#041539]">
      {property.title}
    </p>

    <p className="mt-0.5 text-xs text-[#45464E]">
      Owner · {property.ownerName}
    </p>

    <div className="mt-3 flex items-center gap-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#45464E]">
          Bookings
        </p>
        <p className="mt-0.5 text-sm font-semibold text-[#041539]">
          {hasStats ? property.bookings : "—"}
        </p>
      </div>

      <div className="h-8 w-px bg-[#C5C6CF]" />

      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#45464E]">
          Your Commission
        </p>
        <p className="mt-0.5 text-sm font-bold text-[#041539] ">
          {hasStats
            ? formatCurrency(property.commission!, property.currency)
            : "—"}
        </p>
      </div>
    </div>
  </div>

  <div className="self-start ml-auto p-3">
    <StatusBadge status={property.status} />
  </div>
</div>
  );
}
