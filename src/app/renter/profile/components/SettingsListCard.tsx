import { ChevronRight, LucideIcon } from "lucide-react";

export interface SettingsListItem {
  Icon: LucideIcon;
  label: string;
  description?: string;
  value?: string;
  valueClassName?: string;
  actionLabel?: string;
  onClick?: () => void;
}

interface SettingsListCardProps {
  title?: string;
  items: SettingsListItem[];
  className?: string;
}

function SettingsRow({
  Icon,
  label,
  description,
  value,
  valueClassName,
  actionLabel,
  onClick,
}: SettingsListItem) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between py-3.5 border-b border-gray-50 last:border-0 cursor-pointer text-left"
    >
      <div className="flex items-center gap-3">
        <div className=" flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-[#C5A572]" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-[#1A1A1A]">{label}</span>
          {description && (
            <span className="text-xs text-[#9AA1AC] mt-0.5">{description}</span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {value && (
          <span className={`text-xs ${valueClassName || "text-[#5E6470]"}`}>{value}</span>
        )}
        {actionLabel && (
          <span className="text-sm font-semibold text-[#C5A572]">{actionLabel}</span>
        )}
        <ChevronRight className="w-4 h-4 text-[#C5A572]" />
      </div>
    </button>
  );
}

export default function SettingsListCard({ title, items }: SettingsListCardProps) {
  return (
    <div>
      {title && (
        <h2 className="text-[#1A1A1A] font-bold text-base mb-3">{title}</h2>
      )}
      <div className="bg-white rounded-2xl border border-[#EDEBE6] px-5">
        {items.map((item) => (
          <SettingsRow key={item.label} {...item} />
        ))}
      </div>
    </div>
  );
}