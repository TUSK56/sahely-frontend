import Image from "next/image";
import { ImageOff, MoreVertical, SlidersHorizontal, Star } from "lucide-react";
import { formatCurrency } from "@/src/lib/utils";
import type { PropertyPerformanceRow } from "../data/types";
import { IoFilter } from "react-icons/io5";

interface PropertyPerformanceTableProps {
  rows: PropertyPerformanceRow[];
}

const GRID_COLUMNS = "minmax(0,2.2fr) minmax(0,1.3fr) 90px 140px 70px 24px";

export function PropertyPerformanceTable({ rows }: PropertyPerformanceTableProps) {
  const isEmpty = rows.length === 0;
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div className="min-w-0">
  <p
    className="mb-1 text-[12px] font-normal leading-[16px] tracking-[1.8px] text-[#44474C] uppercase"
  >
    Portfolio Leaderboard
  </p>

  <span
    className=" text-[18px] sm:text-[20px] font-normal leading-[28px] sm:leading-[32px] tracking-[0] text-[#0F1E2D]"
  >
    Best Performing Properties
  </span>
</div>
        <button
          type="button"
          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#5E6470] border border-[#EDEBE6] rounded-full px-3 py-2 sm:py-1.5 hover:border-[#C5A572] hover:text-[#1B2A41] transition-colors cursor-pointer self-start sm:self-auto shrink-0"
        >
          <IoFilter className="w-3.5 h-3.5" />
          Filter Assets
        </button>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
          <h3 className="text-sm font-bold text-[#1A1A1A] mb-1.5">No properties yet</h3>
          <p className="text-[#5E6470] text-sm max-w-xs leading-relaxed">
            Performance data will appear here once your properties start earning revenue.
          </p>
        </div>
      ) : (
        <>
      <div
        className="hidden sm:grid gap-4 pb-3 px-5 border-b border-[#F3F1EC]"
        style={{ gridTemplateColumns: GRID_COLUMNS }}
      >
        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#44474C]">
          Property Name
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#44474C]">
          Location
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#44474C]">
          Revenue
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#44474C]">
          Occupancy
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#44474C]">
          Rating
        </span>
        <span />
      </div>

      <div className="flex flex-col gap-3 sm:gap-0 sm:divide-y sm:divide-[#F3F1EC]">
        {rows.map((row, index) => (
          <div key={row.id}>
            {/* Desktop row — unchanged */}
            <div
              className="hidden sm:grid sm:gap-4 items-center py-3.5 px-5"
              style={{ gridTemplateColumns: GRID_COLUMNS }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-11 h-11 rounded-xl overflow-hidden shrink-0 bg-gray-100">
                  {row.imageUrl ? (
                    <Image src={row.imageUrl} alt={row.name} fill className="object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-gray-400">
                      <ImageOff className="w-4 h-4" />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#0F1E2D] truncate">{row.name}</p>
                  <p className="text-xs text-[#44474C] truncate">{row.assetId}</p>
                </div>
              </div>

              <div className="text-sm text-[#44474C] truncate">
                {row.location}
              </div>

              <div className="text-sm  text-[#0F1E2D]">
                {formatCurrency(row.revenue)}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-[#EFE7D8] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C5A572]"
                    style={{ width: `${row.occupancyPercent}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-[#5E6470] w-9 text-right">
                  {row.occupancyPercent}%
                </span>
              </div>

              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-[#C9A04A] fill-[#C5A572]" />
                <span className="text-sm  text-[#C9A04A]">
                  {row.rating.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                aria-label="Row actions"
                className="text-[#44474C] hover:text-[#1B2A41] transition-colors cursor-pointer shrink-0 justify-self-end"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile card — same data/fields as the desktop row above,
                laid out to avoid horizontal scrolling on small screens. */}
            <div className="sm:hidden flex items-start gap-3 rounded-2xl border border-[#F3F1EC] p-3.5">
              <div className="relative shrink-0">
                <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-gray-100">
                  {row.imageUrl ? (
                    <Image src={row.imageUrl} alt={row.name} fill className="object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-gray-400">
                      <ImageOff className="w-4 h-4" />
                    </div>
                  )}
                </div>
                <span className="absolute -top-1.5 -left-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#1B2A41] text-[10px] font-bold text-white shadow-sm">
                  {index + 1}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0F1E2D] truncate">{row.name}</p>
                    <p className="text-xs text-[#44474C] truncate">{row.assetId}</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Row actions"
                    className="flex h-11 w-11 -mr-2.5 -mt-2 items-center justify-center text-[#44474C] hover:text-[#1B2A41] transition-colors cursor-pointer shrink-0"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>

                {row.location && (
                  <p className="text-xs text-[#44474C] truncate mt-1">{row.location}</p>
                )}

                <div className="grid grid-cols-3 gap-2 mt-2.5">
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#9CA3AF]">Revenue</p>
                    <p className="text-xs font-semibold text-[#0F1E2D] truncate">{formatCurrency(row.revenue)}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#9CA3AF]">Occupancy</p>
                    <p className="text-xs font-semibold text-[#5E6470]">{row.occupancyPercent}%</p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#9CA3AF]">Rating</p>
                    <p className="flex items-center gap-0.5 text-xs font-semibold text-[#C9A04A]">
                      <Star className="w-3 h-3 text-[#C9A04A] fill-[#C5A572] shrink-0" />
                      {row.rating.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
        </>
      )}
    </div>
  );
}
