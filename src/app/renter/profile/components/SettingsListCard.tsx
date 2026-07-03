import { ChevronRight, LucideIcon } from "lucide-react";

export interface SettingsListItem {
  Icon: LucideIcon;
  label: string;
  value?: string;
  onClick?: () => void;
}

interface SettingsListCardProps {
  title?: string;
  items: SettingsListItem[];
}

function SettingsRow({ Icon, label, value, onClick }: SettingsListItem) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between py-3.5 border-b border-gray-50 last:border-0 cursor-pointer text-left"
    >
      <div className="flex items-center gap-3">
        <div className=" flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-[#C5A572]" />
        </div>
        <span className="text-sm font-medium text-[#1A1A1A]">{label}</span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {value && <span className="text-xs text-[#5E6470]">{value}</span>}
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