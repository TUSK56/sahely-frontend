import type { PeakPerformance } from "../data/types";

interface PerformanceCardProps {
  performance: PeakPerformance;
}

export function PerformanceCard({ performance }: PerformanceCardProps) {
  const segments = [
    { ...performance.peak, color: "#1B2A41" },
    { ...performance.offPeak, color: "#C5A572" },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5 sm:p-6 flex-1">
      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9CA3AF] mb-2">
        {performance.eyebrow}
      </p>
      <span className="text-lg font-thin text-[#0F1E2D] mb-5">
        Peak vs Off-Peak Performance
      </span>

      <div className="flex flex-col gap-4 my-5">
        {segments.map((segment) => (
          <div key={segment.label}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-[#1A1A1A] ">{segment.label}</span>
              <span className="text-sm  text-[#1B2A41]">
                {segment.revenueLabel}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#F3F1EC] overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${segment.percent}%`, backgroundColor: segment.color }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#EEF3FB] rounded-xl p-3">
          <p className="text-[8px]  uppercase text-[#5E6470] mb-1">
            {performance.yieldOpportunity.label}
          </p>
          <p className="text-sm  text-[#1B2A41]">
            {performance.yieldOpportunity.value}
          </p>
        </div>
        <div className="bg-[#EEF3FB] rounded-xl p-3">
          <p className="text-[8px]  uppercase text-[#5E6470] mb-1">
            {performance.nextPeakForecast.label}
          </p>
          <p className="text-sm  text-[#1B2A41]">
            {performance.nextPeakForecast.value}
          </p>
        </div>
      </div>
    </div>
  );
}
