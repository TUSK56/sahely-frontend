import { CheckCircle, XCircle, Clock } from "lucide-react";
import { cn } from "@/src/lib/utils";
import type { HouseRule } from "@/src/types/property";

interface HouseRulesProps {
  rules: HouseRule[];
}

const ruleIcon: Record<HouseRule["type"], React.ReactNode> = {
  allowed: <CheckCircle size={15} className="text-emerald-500" />,
  "not-allowed": <XCircle size={15} className="text-red-400" />,
  info: <Clock size={15} className="text-[#5E6470]" />,
};

const ruleValueColor: Record<HouseRule["type"], string> = {
  allowed: "text-green-600 bg-green-100 px-3 py-1 rounded-full border border-green-300",
  "not-allowed": "text-red-500 bg-red-100 px-3 py-1 rounded-full border border-red-300",
  info: "text-[#1A1A1A] font-semibold",
};

export function HouseRules({ rules }: HouseRulesProps) {
  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold text-[#1A1A1A]">House Rules</h2>

      <div className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        {rules.map((rule) => (
          <div
            key={rule.id}
            className="flex items-center justify-between gap-3 px-4 py-3"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="shrink-0">{ruleIcon[rule.type]}</span>
              <span className="text-sm text-[#5E6470] truncate">{rule.label}</span>
            </div>
            <span className={cn("text-xs shrink-0", ruleValueColor[rule.type])}>
              {rule.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
