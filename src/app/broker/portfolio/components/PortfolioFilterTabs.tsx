export type PortfolioFilterKey = "all" | "live" | "pending" | "issue";

interface FilterTab {
  key: PortfolioFilterKey;
  label: string;
  count: number;
}

interface PortfolioFilterTabsProps {
  tabs: FilterTab[];
  activeKey: PortfolioFilterKey;
  onChange: (key: PortfolioFilterKey) => void;
}

export function PortfolioFilterTabs({ tabs, activeKey, onChange }: PortfolioFilterTabsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 pb-5">
      {tabs.map((tab) => (
       <button
  key={tab.key}
  type="button"
  onClick={() => onChange(tab.key)}
  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
    activeKey === tab.key
      ? "bg-[#041539] text-white"
      : "bg-white text-[#1B2A41] border border-[#E5E1D8] hover:border-[#1B2A41]"
  }`}
>
  {tab.label} {tab.count}
</button>
      ))}
    </div>
  );
}
