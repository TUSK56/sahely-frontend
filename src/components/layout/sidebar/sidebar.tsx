"use client";

import {
  Home, Heart, CalendarDays, Wallet, HelpCircle, User, Waves,
  LogOut, Menu, X
} from "lucide-react";
import { FaConciergeBell } from "react-icons/fa";
import React, { useEffect, useState, useCallback, useRef } from 'react'
import Image from "next/image";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logoutUser } from "@/src/lib/api/auth";
import { apiFetch } from "@/src/lib/api/client";
import { useProfile } from "@/src/features/hooks/useProfile";
import { useTranslations } from "next-intl";

function isSectionActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Sidebar() {
  const pathname = usePathname();
  const { profile } = useProfile();
  const navigation = useTranslations("Navigation");
  const common = useTranslations("Common");
  const sidebar = useTranslations("Sidebar");
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);
  const unreadPollRef = useRef<NodeJS.Timeout | null>(null);


  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutUser();
    } finally {
      router.push("/login");
    }
  };

  // Trusts the backend's unread count directly. The support chat page
  // calls PUT /chat/conversations/:id/read whenever it opens or pulls in
  // new messages, so this count reflects reality without any local
  // workaround needed.
  const fetchUnreadSupportCount = useCallback(async () => {
    try {
      const data = await apiFetch<any>(`/chat/unread-count`, { cache: "no-store" });
      const count = data?.data?.count ?? data?.count ?? 0;
      setUnreadSupportCount(count);
    } catch (e) {
      console.error("fetchUnreadSupportCount error", e);
    }
  }, []);

  useEffect(() => {
  fetchUnreadSupportCount();
  unreadPollRef.current = setInterval(fetchUnreadSupportCount, 10000);
  return () => {
    if (unreadPollRef.current) clearInterval(unreadPollRef.current);
  };
}, [fetchUnreadSupportCount]);

useEffect(() => {
  const handleChatRead = () => {
    setUnreadSupportCount(0);
    fetchUnreadSupportCount();
  };
  window.addEventListener("support-chat-read", handleChatRead);
  return () => window.removeEventListener("support-chat-read", handleChatRead);
}, [fetchUnreadSupportCount]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const navItems = [
    { icon: <Home className="w-5 h-5" />, label: navigation("home"), href: "/renter/dashboard" },
    { icon: <Heart className="w-5 h-5" />, label: navigation("wishlist"), href: "/renter/wishlist" },
    { icon: <CalendarDays className="w-5 h-5" />, label: navigation("bookings"), href: "/renter/booking" },
    { icon: <FaConciergeBell className="w-5 h-5" />, label: navigation("services"), href: "/renter/services" },
    { icon: <Wallet className="w-5 h-5" />, label: navigation("wallet"), href: "/renter/wallet" },
    { icon: <Waves className="w-5 h-5" />, label: navigation("mawsem"), href: "/renter/mawsem" },
    { icon: <HelpCircle className="w-5 h-5" />, label: navigation("support"), href: "/renter/support", badge: unreadSupportCount },
    { icon: <User className="w-5 h-5" />, label: navigation("profile"), href: "/renter/profile" },
  ];
  return (
    <div>
      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 z-40">
        <div className="flex items-center gap-2">
          <Image src={sahelyLogo} alt={common("sahelyLogo")} width={28} height={28} className="object-contain" />
          <span className="text-sm font-semibold tracking-[0.15em] uppercase text-[#C5A572]">{common("brand")}</span>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={common("openMenu")}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-[#1B2A41] hover:bg-gray-50 transition-colors"
        >
          <Menu className="w-5 h-5" />
          {unreadSupportCount > 0 && (
            <span className="absolute top-2.5 right-3.5 w-2 h-2 rounded-full bg-[#D6392E]" />
          )}
        </button>
      </div>

      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/40 z-40"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-screen w-[260px] bg-white flex flex-col border-r border-gray-100 transform transition-transform duration-300 ease-in-out z-50 md:z-40 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="px-6 pt-6 pb-5 flex items-center gap-3">
          <Image src={sahelyLogo} alt={common("sahelyLogo")} width={36} height={36} className="object-contain" />
          <span className="text-lg font-semibold tracking-[0.2em] uppercase text-[#C5A572]">{common("brand")}</span>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label={common("closeMenu")}
            className="md:hidden ml-auto text-[#5E6470] hover:text-[#1A1A1A] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

       
        <div className="mx-4 mb-6 bg-[#1B2A41] rounded-2xl p-5 relative overflow-hidden">
          {/* Decorative Circle */}
          <div className="absolute -bottom-12 -right-8 w-32 h-32 bg-white/[0.06] rounded-full pointer-events-none" />
          
          <div className="relative z-10">
           <p className="text-[#C5A572] text-[10px] font-bold mb-2 tracking-widest uppercase leading-normal pt-0.5">{common("today")}</p>
            <p className="text-white text-lg font-bold leading-snug mb-3">
              {common("welcomeBack")}<br />{profile?.firstName?.toLowerCase()}
            </p>
            <p className="text-white/60 text-[11px] leading-relaxed">
              &quot;{sidebar("renterWelcome")}&quot;
            </p>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 flex flex-col gap-1 px-4 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = isSectionActive(pathname, item.href);
            return (
              <Link key={item.label} href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive
                    ? "bg-[#C5A572] text-[#1B2A41] font-semibold"
                    : "text-[#5E6470] hover:text-[#1A1A1A] hover:bg-gray-50 font-medium"
                }`}>
                <div className={isActive ? "text-[#1B2A41]" : "text-[#5E6470]"}>
                  {item.icon}
                </div>
                <span className="text-sm flex-1">{item.label}</span>
                {!!item.badge && item.badge > 0 && (
                  <span
                    className={`min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full text-[10px] font-bold ${
                      isActive ? "bg-[#1B2A41] text-white" : "bg-[#D6392E] text-white"
                    }`}
                  >
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

       
        <div className="px-4 pb-6 pt-2">
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-[#1B2A41] text-white hover:bg-[#243652] transition-colors font-medium disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm">{isLoggingOut ? navigation("loggingOut") : navigation("logout")}</span>
          </button>
        </div>
      </aside>

    </div>
  )
}
