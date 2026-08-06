"use client";

import Link from "next/link";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";

const TAB_LABELS = ["All", "Upcoming", "Active", "Past"] as const;

interface BookingHeaderTabsProps {
  activeTabLabel: (typeof TAB_LABELS)[number];
}

// This is the shared "Header" tab-nav rendered by the Hub, Active, and Past
// pages, reused as-is for renter/broker/owner (see RenterBookingPage's
// heroMode wrappers). Hrefs must go through basePath — this component used
// to hardcode /renter/booking/*, so a broker or owner clicking a tab here
// got sent into the renter's own booking pages instead of their own.
export function BookingHeaderTabs({ activeTabLabel }: BookingHeaderTabsProps) {
  const { basePath } = useRoleBasePath();
  const FILTER_TABS = [
    { label: "All", href: `${basePath}/booking` },
    { label: "Upcoming", href: `${basePath}/booking/upcoming` },
    { label: "Active", href: `${basePath}/booking/active` },
    { label: "Past", href: `${basePath}/booking/past` },
  ] as const;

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
