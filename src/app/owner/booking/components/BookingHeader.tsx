import Link from "next/link";

const FILTER_TABS = [
  { label: "Upcoming", href: "/owner/booking/upcoming" },
  { label: "Active", href: "/owner/booking/active" },
  { label: "Past", href: "/owner/booking/past" },
] as const;

interface BookingHeaderProps {
  activeTabLabel: (typeof FILTER_TABS)[number]["label"];
  title?: string;
  subtitle?: string;
}

export function BookingHeader({
  activeTabLabel,
  title = "Bookings",
  subtitle = "Accepted bookings only",
}: BookingHeaderProps) {
  return (
    <div className="flex flex-col gap-3 mb-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-[#1B2A4E]">{title}</h1>
        <p className="text-sm text-[#5E6470]">{subtitle}</p>
      </div>

      <div className="flex items-center rounded-xl p-2 gap-3.5 overflow-x-auto">
        {FILTER_TABS.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            className={`shrink-0 px-7 py-2 rounded-full text-sm font-medium transition-all ${
              tab.label === activeTabLabel
                ? "bg-[#1B2A41] text-white shadow-sm"
                : "bg-white text-[#5E6470] border border-[#EDEBE6] hover:border-[#1B2A41] hover:text-[#1B2A41]"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
