import type { KPIStat } from "../data/types";
import { KPIStatCard } from "./KPIStatCard";

interface KPIStatsRowProps {
  stats: KPIStat[];
}

export function KPIStatsRow({ stats }: KPIStatsRowProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {stats.map((stat) => (
        <KPIStatCard key={stat.id} stat={stat} />
      ))}
    </div>
  );
}
