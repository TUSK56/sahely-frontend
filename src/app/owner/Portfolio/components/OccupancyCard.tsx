import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { OccupancySummary } from "../data/types";

interface OccupancyCardProps {
  summary: OccupancySummary;
}

const RING_SIZE = 176;
const RING_STROKE = 14;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function OccupancyCard({ summary }: OccupancyCardProps) {
  const dashOffset =
    RING_CIRCUMFERENCE - (summary.ratePercent / 100) * RING_CIRCUMFERENCE;
  const isNegativeChange = summary.changeTone === "negative";

  return (
    <div className="bg-[#1B2A41] rounded-2xl p-6 sm:p-8">
      <div className="flex flex-col">
      <span className="text-[10px]  uppercase text-white/40">
        {summary.eyebrow}
      </span>
      <span className="text-white text-lg font-[100]  mb-6">Occupancy Rate</span>
</div>  
      <div className="flex justify-center mb-4">
        <div className="relative" style={{ width: RING_SIZE, height: RING_SIZE }}>
          <svg width={RING_SIZE} height={RING_SIZE} className="-rotate-90">
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth={RING_STROKE}
            />
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              stroke="#C5A572"
              strokeWidth={RING_STROKE}
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-white text-3xl font-bold">
              {summary.ratePercent}%
            </span>
            <span className="text-white/50 text-[10px] font-bold uppercase tracking-[0.15em] mt-1 text-center px-4">
              {summary.ringCaption}
            </span>
          </div>
        </div>
      </div>

      <div className="text-center mb-8">
        <p
          className={`flex items-center justify-center gap-0.5 text-sm font-semibold ${
            isNegativeChange ? "text-[#F87171]" : "text-[#4ADE80]"
          }`}
        >
          {isNegativeChange ? (
            <ArrowDownRight className="w-4 h-4" />
          ) : (
            <ArrowUpRight className="w-4 h-4" />
          )}
          {summary.changeCaption}
        </p>
        <p className="text-white/40 text-xs mt-1">{summary.subCaption}</p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between bg-white/[0.06] rounded-xl px-4 py-3">
          <span className="text-white/70 text-sm">Active Bookings</span>
          <span className="text-white text-sm font-bold">
            {summary.activeBookings}
          </span>
        </div>
        <div className="flex items-center justify-between bg-white/[0.06] rounded-xl px-4 py-3">
          <span className="text-white/70 text-sm">Upcoming Arrivals</span>
          <span className="text-white text-sm font-bold">
            {summary.upcomingArrivals}
          </span>
        </div>
      </div>
    </div>
  );
}
