import type { BrokerWalletPeriod, BrokerWalletPeriodStats } from "@/src/types/broker";

interface StatCardProps {
  label: string;
  value: string;
  valueClassName?: string;
}

function StatCard({ label, value, valueClassName = "text-[#1A1A1A]" }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] p-5 flex-1">
      <p className="text-[#9CA3AF] text-[10px] font-bold uppercase tracking-[0.15em] mb-2">
        {label}
      </p>
      <p className={`text-2xl font-bold ${valueClassName}`}>{value}</p>
    </div>
  );
}

function formatCompact(amount: number): string {
  if (amount >= 1000) {
    return `${(amount / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(amount);
}

const PERIOD_LABEL: Record<BrokerWalletPeriod, string> = {
  thisMonth: "Earned This Month",
  lastMonth: "Earned Last Month",
};

interface CommissionStatsRowProps {
  stats: BrokerWalletPeriodStats;
  period: BrokerWalletPeriod;
}

export function CommissionStatsRow({ stats, period }: CommissionStatsRowProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
      <StatCard label={PERIOD_LABEL[period]} value={formatCompact(stats.earned)} />
      <StatCard
        label="Pending"
        value={formatCompact(stats.pending)}
        valueClassName={stats.pending > 0 ? "text-[#B8935A]" : "text-[#1A1A1A]"}
      />
      <StatCard label="Bookings" value={String(stats.bookings)} />
    </div>
  );
}
