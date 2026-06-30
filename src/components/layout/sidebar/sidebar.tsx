"use client";

import {
  Home, Heart, CalendarDays, Wrench, Wallet, HelpCircle, User,
   Menu, X,
} from "lucide-react";
import { FiLogOut } from "react-icons/fi";

import { useState } from "react";
import Image from "next/image";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import Link from "next/link";

const navItems = [
  { Icon: Home,        label: "Home",        href: "/renter/dashboard", active: true },
  { Icon: Heart,       label: "Wishlist",    href: "/renter/wishlist" },
  { Icon: CalendarDays,label: "My Bookings", href: "/renter/booking" },
  { Icon: Wrench,      label: "Services",    href: "/renter/services" },
  { Icon: Wallet,      label: "Wallet",      href: "/renter/wallet" },
  { Icon: HelpCircle,  label: "Support",     href: "/renter/support" },
  { Icon: User,        label: "Profile",     href: "/renter/profile" },
];

function SidebarContent({ onLinkClick }: { onLinkClick?: () => void }) {
  return (
    <div className="bg-[#FAFAF8]">
      {/* Logo */}
      <div className="p-4 flex items-center gap-4">
        <Image src={sahelyLogo} alt="Sahely logo" width={36} height={36} className="object-contain bg-white rounded-full w-10 h-10" />
        <span className="text-2xl font-semibold text-[#C5A572]">Sahely</span>
      </div>

      {/* Welcome card */}
      <div className="mx-3 mb-4 bg-[#1B2A41] rounded-2xl p-3.5">
        <p className=" text-white text-[10px] font-bold mb-2 tracking-widest uppercase">TODAY</p>
        <p className="text-white text-md font-semibold leading-snug mb-1.5">
          Welcome back,<br />toka
        </p>
        <p className="text-white/60 text-[11px] leading-relaxed">
          &quot;Experience coastal luxury, tailored to your lifestyle. Your seamless stay begins here.&quot;
        </p>
      </div>

      {/* Nav items */}
      <nav className="flex-1 flex flex-col gap-0.5 px-4 overflow-y-auto">
        {navItems.map(({ Icon, label, href, active }) => (
          <Link
            key={label}
            href={href}
            onClick={onLinkClick}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${
              active
                ? "bg-[#C5A572] text-[#1B2A41] font-semibold"
                : "text-[#5E6470] hover:text-[#1A1A1A] hover:bg-gray-50 font-medium"
            }`}
          >
            <Icon className={`w-5 h-5 ${active ? "text-[#1B2A41]" : "text-[#5E6470]"}`} />
            <span className="text-sm">{label}</span>
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-4  pt-10">
        <button className="w-full flex items-center justify-center gap-1 px-2 py-2.5 rounded-full bg-[#1B2A41] text-white hover:bg-[#243652] transition-colors font-medium cursor-pointer">
          <FiLogOut   />
          <span className="text-sm">Logout</span>
        </button>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Layout spacer: holds 260px in the flex row on desktop so main doesn't overlap the fixed aside */}
      <div className="hidden lg:block w-[230px] shrink-0" aria-hidden />

      {/* Mobile hamburger — visible below lg */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-3.5 left-4 z-50 w-9 h-9 flex items-center justify-center rounded-xl bg-white shadow-md border border-gray-100"
        aria-label="Open navigation menu"
      >
        <Menu className="w-5 h-5 text-[#1A1A1A]" />
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-[230px] bg-white flex-col z-40 border-r border-gray-100">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          {/* Backdrop */}
          <div
            className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            onClick={() => setMobileOpen(false)}
          />
          {/* Drawer panel */}
          <aside className="lg:hidden fixed left-0 top-0 h-screen w-[260px] bg-white flex flex-col z-50 border-r border-gray-100 shadow-2xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4 text-[#5E6470]" />
            </button>
            <SidebarContent onLinkClick={() => setMobileOpen(false)} />
          </aside>
        </>
      )}
    </>
  );
}
