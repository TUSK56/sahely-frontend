"use client";

import {
  Home, Heart, CalendarDays, Wrench, Wallet, HelpCircle, User, Waves,
  LogOut
} from "lucide-react";
import { FaConciergeBell } from "react-icons/fa";
import React from 'react'
import Image from "next/image";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { icon: <Home className="w-5 h-5" />, label: "Home", href: "/renter/dashboard" },
    { icon: <Heart className="w-5 h-5" />, label: "Wishlist", href: "/renter/wishlist" },
    { icon: <CalendarDays className="w-5 h-5" />, label: "My Bookings", href: "/renter/booking" },
    { icon: <FaConciergeBell className="w-5 h-5" />, label: "Services", href: "/renter/services" },
    { icon: <Wallet className="w-5 h-5" />, label: "Wallet", href: "/renter/wallet" },
     { icon: <Waves className="w-5 h-5" />, label: "AL MAWSEM", href: "/renter/mawsem" },
    { icon: <HelpCircle className="w-5 h-5" />, label: "Support", href: "/renter/support" },
    { icon: <User className="w-5 h-5" />, label: "Profile", href: "/renter/profile" },
  ];
  return (
    <div>
          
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
           <p className="text-[#C5A572] text-[10px] font-bold mb-2 tracking-widest uppercase leading-normal pt-0.5">TODAY</p>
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
}