"use client";

import {
  Home, Heart, CalendarDays, Wrench, Wallet, HelpCircle, User,
<<<<<<< HEAD
  Menu, X,
} from "lucide-react";
import { FiLogOut } from "react-icons/fi";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import Link from "next/link";

const navItems = [
  { Icon: Home,         label: "Home",        href: "/renter/dashboard" },
  { Icon: Heart,        label: "Wishlist",    href: "/renter/wishlist" },
  { Icon: CalendarDays, label: "My Bookings", href: "/renter/booking" },
  { Icon: Wrench,       label: "Services",    href: "/renter/services" },
  { Icon: Wallet,       label: "Wallet",      href: "/renter/wallet" },
  { Icon: HelpCircle,   label: "Support",     href: "/renter/support" },
  { Icon: User,         label: "Profile",     href: "/renter/profile" },
];

function SidebarContent({ onLinkClick }: { onLinkClick?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="bg-white flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 pt-6 pb-3 flex items-center gap-3">
        <Image src={sahelyLogo} alt="Sahely logo" width={36} height={36} className="object-contain" />
        <span className="text-lg font-semibold tracking-[0.2em] uppercase text-[#C5A572]">Sahely</span>
      </div>

      {/* Welcome card */}
      <div className="mx-4 mb-2 bg-[#1B2A41] rounded-2xl p-3.5">
        <p className="text-[#C5A572] text-[10px] font-bold mb-2 tracking-widest uppercase">TODAY</p>
        <p className="text-white text-lg font-bold leading-snug mb-1.5">
          Welcome back,<br />toka
        </p>
        <p className="text-white/60 text-[11px] leading-relaxed">
          &quot;Experience coastal luxury, tailored to your lifestyle. Your seamless stay begins here.&quot;
        </p>
      </div>

      {/* Nav items */}
      <nav className="flex-1 flex flex-col gap-1 px-4 overflow-y-auto">
        {navItems.map(({ Icon, label, href }) => {
          const isActive = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={label}
              href={href}
              onClick={onLinkClick}
              className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all ${
                isActive
                  ? "bg-[#C5A572] text-[#1B2A41] font-semibold"
                  : "text-[#5E6470] hover:text-[#1A1A1A] hover:bg-gray-50 font-medium"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-[#1B2A41]" : "text-[#5E6470]"}`} />
              <span className="text-sm">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-4 pb-6 pt-2">
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-[#1B2A41] text-white hover:bg-[#243652] transition-colors font-medium cursor-pointer">
          <FiLogOut />
          <span className="text-sm">Logout</span>
        </button>
      </div>
    </div>
  );
}
=======
  LogOut
} from "lucide-react";
import { FaConciergeBell } from "react-icons/fa";
import React from 'react'
import Image from "next/image";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import Link from "next/link";
import { usePathname } from "next/navigation";
>>>>>>> cf21964c147f6563e6fa544224f6d5c4bfa994be

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);

<<<<<<< HEAD
  // Prevent background scroll while drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Close on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      {/* Mobile menu trigger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-30 w-10 h-10 flex items-center
         justify-center rounded-full bg-white shadow-md"
        aria-label="Open navigation menu"
      >
        <Menu className="w-5 h-5 text-[#1B2A41]" />
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-[260px] flex-col z-40 border-r border-gray-100">
        <SidebarContent />
      </aside>

      {/* Mobile drawer with animated backdrop and panel */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="mobile-backdrop"
              className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              key="mobile-drawer"
              className="lg:hidden fixed left-0 top-0 h-screen w-[260px] bg-white flex flex-col z-50 border-r border-gray-100 shadow-2xl"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                aria-label="Close navigation menu"
              >
                <X className="w-4 h-4 text-[#5E6470]" />
              </button>
              <SidebarContent onLinkClick={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
=======
  const navItems = [
    { icon: <Home className="w-5 h-5" />, label: "Home", href: "/renter/dashboard" },
    { icon: <Heart className="w-5 h-5" />, label: "Wishlist", href: "/renter/wishlist" },
    { icon: <CalendarDays className="w-5 h-5" />, label: "My Bookings", href: "/renter/booking" },
    { icon: <FaConciergeBell className="w-5 h-5" />, label: "Services", href: "/renter/services" },
    { icon: <Wallet className="w-5 h-5" />, label: "Wallet", href: "/renter/wallet" },
    { icon: <HelpCircle className="w-5 h-5" />, label: "Support", href: "/renter/support" },
    { icon: <User className="w-5 h-5" />, label: "Profile", href: "/renter/profile" },
  ];
  return (
    <div className="w-[260px] flex-shrink-0">
          
      <aside className="fixed left-0 top-0 h-screen w-[260px] bg-white flex flex-col z-40 border-r border-gray-100">
        {/* Logo */}
        <div className="px-6 pt-6 pb-5 flex items-center gap-3">
          <Image src={sahelyLogo} alt="Sahely logo" width={36} height={36} className="object-contain" />
          <span className="text-lg font-semibold tracking-[0.2em] uppercase text-[#C5A572]">Sahely</span>
        </div>

       
        <div className="mx-4 mb-6 bg-[#1B2A41] rounded-2xl p-5 relative overflow-hidden">
          {/* Decorative Circle */}
          <div className="absolute -bottom-12 -right-8 w-32 h-32 bg-white/[0.06] rounded-full pointer-events-none" />
          
          <div className="relative z-10">
            <p className="text-[#C5A572] text-[10px] font-bold mb-2 tracking-widest uppercase">TODAY</p>
            <p className="text-white text-lg font-bold leading-snug mb-3">
              Welcome back,<br />toka
            </p>
            <p className="text-white/60 text-[11px] leading-relaxed">
              &quot;Experience coastal luxury, tailored to your lifestyle. Your seamless stay begins here.&quot;
            </p>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 flex flex-col gap-1 px-4 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.label} href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive
                    ? "bg-[#C5A572] text-[#1B2A41] font-semibold"
                    : "text-[#5E6470] hover:text-[#1A1A1A] hover:bg-gray-50 font-medium"
                }`}>
                <div className={isActive ? "text-[#1B2A41]" : "text-[#5E6470]"}>
                  {item.icon}
                </div>
                <span className="text-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>

       
        <div className="px-4 pb-6 pt-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-[#1B2A41] text-white hover:bg-[#243652] transition-colors font-medium">
            <LogOut className="w-5 h-5" />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </aside>

    </div>
  )
>>>>>>> cf21964c147f6563e6fa544224f6d5c4bfa994be
}
