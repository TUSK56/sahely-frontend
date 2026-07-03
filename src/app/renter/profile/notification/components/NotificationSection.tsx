import NotificationToggle from "./NotificationToggle";

export interface NotificationItem {
  id: string;
  label: string;
  subtitle: string;
  enabled: boolean;
}

interface NotificationRowProps extends NotificationItem {
  onToggle: () => void;
}

function NotificationRow({ label, subtitle, enabled, onToggle }: NotificationRowProps) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-gray-50 last:border-0">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#1A1A1A]">{label}</p>
        <p className="text-xs text-[#9CA3AF] mt-0.5">{subtitle}</p>
      </div>
      <NotificationToggle checked={enabled} onChange={onToggle} label={label} />
    </div>
  );
}

interface NotificationSectionProps {
  title: string;
  items: NotificationItem[];
  onToggle: (id: string) => void;
}

export default function NotificationSection({ title, items, onToggle }: NotificationSectionProps) {
  return (
    <div>
      <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-2.5">
        {title}
      </h2>
      <div className="bg-white rounded-2xl border border-[#EDEBE6] px-5">
        {items.map((item) => (
          <NotificationRow key={item.id} {...item} onToggle={() => onToggle(item.id)} />
        ))}
      </div>
    </div>
  );
}
