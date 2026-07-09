import type { BrokerWalletPeriod } from "@/src/types/broker";

const PERIODS: { key: BrokerWalletPeriod; label: string }[] = [
  { key: "thisMonth", label: "This Month" },
  { key: "lastMonth", label: "Last Month" },
];

interface WalletPeriodToggleProps {
  activePeriod: BrokerWalletPeriod;
  onChange: (period: BrokerWalletPeriod) => void;
}

export function WalletPeriodToggle({ activePeriod, onChange }: WalletPeriodToggleProps) {
  return (
    <div className="flex items-center gap-2.5">
      {PERIODS.map((period) => (
        <button
          key={period.key}
          type="button"
          onClick={() => onChange(period.key)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
            activePeriod === period.key
              ? "bg-[#041539] text-white"
              : " text-[#1B2A41] border border-[#1B2A41] hover:border-[#1B2A41]"
          }`}
        >
          {period.label}
        </button>
      ))}
    </div>
  );
}
