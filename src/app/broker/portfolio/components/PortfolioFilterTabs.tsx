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
    <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none flex-nowrap">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer shrink-0 ${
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
