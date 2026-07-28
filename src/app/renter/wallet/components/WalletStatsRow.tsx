import { useCurrency } from "@/src/features/context/CurrencyContext";

interface WalletStatCardProps {
  label: string;
  value: string;
  valueClassName?: string;
}

function WalletStatCard({ label, value, valueClassName = "text-[#1A1A1A]" }: WalletStatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] p-5 flex-1">
      <p className="text-[#9CA3AF] text-[10px] font-bold uppercase tracking-[0.15em] mb-2">
        {label}
      </p>
      <p className={`text-2xl font-bold ${valueClassName}`}>{value}</p>
    </div>
  );
}

interface WalletStatsRowProps {
  addedThisSeason: number;
  openViolations: number;
  currency: string;
}

export default function WalletStatsRow({
  addedThisSeason,
  openViolations,
}: WalletStatsRowProps) {
  const { formatPrice } = useCurrency();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <WalletStatCard
        label="Added This Season"
        value={formatPrice(addedThisSeason)}
        valueClassName="text-[#16A34A]"
      />
      <WalletStatCard
        label="Open Violations"
        value={String(openViolations)}
        valueClassName={openViolations > 0 ? "text-[#C5A572]" : "text-[#1A1A1A]"}
      />
    </div>
  );
}
