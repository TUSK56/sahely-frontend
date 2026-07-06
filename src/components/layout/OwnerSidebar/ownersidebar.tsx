"use client";

import {
  Home, Heart, CalendarDays, Wallet, HelpCircle, User, Waves,
  LogOut, Building2, Briefcase
} from "lucide-react";
import { FaConciergeBell } from "react-icons/fa";
import React from 'react'
import Image from "next/image";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { logoutUser } from "@/src/lib/api/auth";


export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutUser();
    } finally {
      router.push("/login");
    }
  };

 
  const ownerItems = [
    { icon: <Home className="w-5 h-5" />, label: "Home", href: "/owner/dashboard" },
    { icon: <Building2 className="w-5 h-5" />, label: "My Properties", href: "/owner/properties" },
    { icon: <CalendarDays className="w-5 h-5" />, label: "Bookings", href: "/owner/bookings" },
    { icon: <Briefcase className="w-5 h-5" />, label: "Portfolio", href: "/owner/portfolio" },
    { icon: <Wallet className="w-5 h-5" />, label: "Wallet", href: "/owner/wallet" },
    { icon: <HelpCircle className="w-5 h-5" />, label: "Support", href: "/owner/support" },
    { icon: <User className="w-5 h-5" />, label: "Profile", href: "/owner/profile" },
  ];

  const renterItems = [
    { icon: <Heart className="w-5 h-5" />, label: "Wishlist", href: "/owner/wishlist" },
    { icon: <CalendarDays className="w-5 h-5" />, label: "My Bookings", href: "/owner/booking" },
    { icon: <FaConciergeBell className="w-5 h-5" />, label: "Services", href: "/owner/services" },
  ];

  const renderLink = (item: { icon: React.ReactNode; label: string; href: string }) => {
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
  };

  return (
    <div>
      <aside className="fixed left-0 top-0 h-screen w-[260px] bg-white flex flex-col z-40 border-r border-gray-100">
        {/* Logo */}
        <div className="px-6 pt-6 pb-5 flex items-center gap-3">
          <Image src={sahelyLogo} alt="Sahely logo" width={36} height={36} className="object-contain" />
          <span className="text-lg font-semibold tracking-[0.2em] uppercase text-[#C5A572]">Sahely</span>
        </div>

        {/* Welcome card */}
        <div className="mx-4 mb-6 bg-[#1B2A41] rounded-2xl p-5 relative overflow-hidden">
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
        <nav className="flex-1 flex flex-col gap-4 px-4 overflow-y-auto">
          {/* Owner Tools */}
          <div className="flex flex-col gap-1">
            <p className="text-[10px] font-bold tracking-widest uppercase text-[#9AA1AC] px-4 mb-1">
              Owner Tools
            </p>
            {ownerItems.map(renderLink)}
          </div>

          {/* Renter Mode */}
          <div className="flex flex-col gap-1">
            <p className="text-[10px] font-bold tracking-widest uppercase text-[#9AA1AC] px-4 mb-1">
              Renter Mode
            </p>
            {renterItems.map(renderLink)}
          </div>
        </nav>

        {/* Logout */}
        <div className="px-4 pb-6 pt-2">
         <button
  onClick={handleLogout}
  disabled={isLoggingOut}
  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-[#1B2A41] text-white hover:bg-[#243652] transition-colors font-medium disabled:opacity-60 disabled:cursor-not-allowed"
>
  <LogOut className="w-5 h-5" />
  <span className="text-sm">{isLoggingOut ? "Logging out..." : "Logout"}</span>
</button>
        </div>
      </aside>
    </div>
  )
}
