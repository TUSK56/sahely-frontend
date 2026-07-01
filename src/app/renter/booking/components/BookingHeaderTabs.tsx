"use client";

import Link from "next/link";

const FILTER_TABS = [
  { label: "All", href: "/renter/booking" },
  { label: "Upcoming", href: "/renter/booking/upcoming" },
  { label: "Active", href: "/renter/booking/active" },
  { label: "Past", href: "/renter/booking/past" },
] as const;

interface BookingHeaderTabsProps {
  activeTabLabel: (typeof FILTER_TABS)[number]["label"];
}

export function BookingHeaderTabs({ activeTabLabel }: BookingHeaderTabsProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-[#1A1A1A]">My Bookings</h1>
        <p className="text-sm text-[#5E6470]">
          Manage your luxury stays and planned escapes.
        </p>
      </div>

      <div className="flex items-center bg-white border border-[#EDEBE6] rounded-xl p-2 gap-2 overflow-x-auto">
        {FILTER_TABS.map((tab) => {
          const isActive = tab.label === activeTabLabel;
          return (
            <Link
              key={tab.label}
              href={tab.href}
              className={`shrink-0 px-5 py-1 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? "bg-[#1B2A41] text-white shadow-sm"
                  : "bg-white text-[#5E6470] border border-[#EDEBE6] hover:border-[#1B2A41] hover:text-[#1B2A41]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
