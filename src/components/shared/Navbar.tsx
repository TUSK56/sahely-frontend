"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search, Settings, Bell, ChevronLeft } from "lucide-react";
import { useProfile } from "@/src/features/hooks/useProfile";
import { useSearchSuggestions } from "@/src/features/hooks/useSearchSuggestions";
import { getSuggestionLabel } from "@/src/types/search";
import { useOwnerSearchSetter } from "@/src/features/context/OwnerSearchContext";
import { useNotifications } from "@/src/features/hooks/useNotifications";
import { useOpenNotification } from "@/src/features/hooks/useOpenNotification";
import { NotificationsDropdown } from "./NotificationsDropdown";

const DEFAULT_AVATAR_URL = "/images/profileInfo.jpg";

interface NavbarProps {
  bgColor?: string;
}

const APP_ROLES = ["renter", "broker", "owner"] as const;

/** Sidebar "Home" destinations — back arrow is hidden on these pages only. */
const DASHBOARD_PATHS = new Set([
  "/renter/dashboard",
  "/owner/dashboard",
  "/broker/dashboard",
]);

export default function Navbar({ bgColor = "bg-[#F4EBE1]" }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const currentRole = APP_ROLES.find((role) => pathname?.startsWith(`/${role}`)) || "renter";
  const isOwner = currentRole === "owner";
  // Owner has two modes under /owner: managing their own listings (search box
  // filters OwnerSearchContext) and "Renter Booking Mode" under /owner/stay
  // (search box should behave exactly like Renter's — navigate to /search).
  const isOwnerRentMode = pathname?.startsWith("/owner/stay") ?? false;
  const isOwnerManageMode = isOwner && !isOwnerRentMode;
  const searchBasePath = isOwnerRentMode ? "/owner/stay" : currentRole === "broker" ? "/broker" : "/renter";
  const showBackButton = !DASHBOARD_PATHS.has(pathname ?? "");

  const [query, setQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { profile, isLoading } = useProfile();
  // Polls in the background so the bell reflects new notifications (e.g. a
  // booking approval) without the person needing to open the list first.
  const { notifications, unreadCount, isLoading: isNotifLoading, error: notifError, markAsRead } =
    useNotifications(true);
  const openNotification = useOpenNotification(markAsRead);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isNotifOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isNotifOpen]);
  const {
    suggestions,
    isLoading: isSuggestionsLoading,
    error: suggestionsError,
  } = useSearchSuggestions(isOwnerManageMode ? "" : query); // don't hit search suggestions API while Owner is managing their own listings
  const setOwnerQuery = useOwnerSearchSetter();

  const showSuggestions = !isOwnerManageMode && isSearchFocused && query.trim().length > 0;
  const displayName = profile
    ? [profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
      profile.fullLegalName ||
      profile.email
    : "";

  // Live debounced navigation to this role's /search as the person types
  // (skipped while Owner is managing their own listings, see isOwnerManageMode above).
  useEffect(() => {
    if (isOwnerManageMode) return;

    const timer = setTimeout(() => {
      if (query.trim()) {
        router.push(`${searchBasePath}/search?q=${encodeURIComponent(query.trim())}`);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, router, isOwnerManageMode, searchBasePath]);

  const handleSearch = () => {
    if (isOwnerManageMode) {
      setOwnerQuery(query.trim());
      return;
    }
    if (query.trim()) {
      router.push(`${searchBasePath}/search?q=${encodeURIComponent(query.trim())}`);
    } else {
      router.push(`${searchBasePath}/search`);
    }
  };

  const handleSuggestionClick = (label: string) => {
    setQuery(label);
    setIsSearchFocused(false);
    router.push(`${searchBasePath}/search?q=${encodeURIComponent(label)}`);
  };

  const placeholder = isOwnerManageMode
    ? "Search your properties, bookings…"
    : "Search destinations, resorts, or villas";

  return (
    <header
      className={`sticky top-0 z-30 px-4 sm:px-8 py-4 flex items-center gap-2 sm:gap-4 ${bgColor}`}
    >
      {showBackButton && (
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="w-8 h-8 shrink-0 rounded-full border border-gray-200 bg-white flex items-center justify-center text-[#5E6470] hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      )}

      <div className="flex-1 min-w-0 max-w-xl relative">
        <Search
          onClick={handleSearch}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 cursor-pointer"
        />
        <input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setTimeout(() => setIsSearchFocused(false), 150)}
          className="w-full pl-11 pr-12 py-2.5 bg-white rounded-full text-sm text-gray-600 placeholder-gray-400 outline-none shadow-sm border border-gray-100 focus:border-[#C5A572] transition-colors"
        />

        {showSuggestions && (
          <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden z-40">
            {isSuggestionsLoading ? (
              <p className="px-4 py-3 text-sm text-gray-400">Searching…</p>
            ) : suggestionsError ? (
              <p className="px-4 py-3 text-sm text-red-500">{suggestionsError}</p>
            ) : suggestions.length === 0 ? (
              <p className="px-4 py-3 text-sm text-gray-400">No suggestions found.</p>
            ) : (
              <ul>
                {suggestions
                  .map((suggestion) => getSuggestionLabel(suggestion))
                  .filter((label) => label.length > 0)
                  .map((label) => (
                    <li key={label}>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSuggestionClick(label)}
                        className="w-full text-left px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
                      >
                        {label}
                      </button>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-4 shrink-0">
        {/* Notifications Bell — opens a dropdown preview; full history/settings still live at the Profile notifications page */}
     <div ref={notifRef} className="relative">
  <button
    onClick={() => setIsNotifOpen((open) => !open)}
    className="
      relative
      w-8 h-8
      flex items-center justify-center
      cursor-pointer
      transition-colors duration-200
      pr-2.5
      text-gray-400
      hover:text-gray-600
    "
    aria-label="Notifications"
  >
    <Bell
      className={`w-6 h-6  transition-colors duration-200
 hover:text-gray-600 ${
        unreadCount > 0 ? "text-gray-400" : "text-gray-400"
      }`}
    />

    {unreadCount > 0 && (
      <span
        className="
          absolute
          -top-1.5
          right-0.5
          flex items-center justify-center
          min-w-[16px]
          h-5
w-5
          rounded-full
          bg-[#D6392E]
          border border-white
          text-[10px]
          text-white
          shadow-sm
        "
      >
        {unreadCount > 99 ? "99+" : unreadCount}
      </span>
    )}
  </button>

  {isNotifOpen && (
    <NotificationsDropdown
      notifications={notifications}
      isLoading={isNotifLoading}
      error={notifError}
      onOpenNotification={openNotification}
      viewAllHref={`/${currentRole}/profile/notification`}
      onClose={() => setIsNotifOpen(false)}
    />
  )}
</div>

<button
  onClick={() => router.push(`/${currentRole}/profile`)}
  aria-label="Settings"
  className="
    w-8 h-8
    flex items-center justify-center
    text-gray-400
    hover:text-gray-600
    border-r border-gray-300
    pr-2.5
    cursor-pointer
    transition-colors duration-200
  "
>
  <Settings className="w-6 h-6" />
</button>

        <div className="hidden sm:flex flex-col text-right">
          <p className="text-sm font-semibold text-[#1A1A1A] leading-tight">
            {isLoading ? "…" : displayName}
          </p>
          <p className="text-[11px] text-[#5E6470]">
            Personal account
          </p>
        </div>

        <div className="w-10 h-10 rounded-full cursor-pointer shadow-xl overflow-hidden bg-gray-200 shrink-0">
          <img
            src={profile?.avatarUrl || DEFAULT_AVATAR_URL}
            alt="Avatar"
            className="w-full h-full object-cover "
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = DEFAULT_AVATAR_URL;
            }}
            onClick={() => router.push(`/${currentRole}/profile`)}
          />
        </div>
      </div>
    </header>
  );
}