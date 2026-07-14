"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search, Settings, Bell } from "lucide-react";
import { useProfile } from "@/src/features/hooks/useProfile";
import { useSearchSuggestions } from "@/src/features/hooks/useSearchSuggestions";
import { getSuggestionLabel } from "@/src/types/search";
import { useOwnerSearchSetter } from "@/src/features/context/OwnerSearchContext";
import { useTranslations } from "next-intl";

const DEFAULT_AVATAR_URL = "/images/profileInfo.jpg";

interface NavbarProps {
  bgColor?: string;
}

const APP_ROLES = ["renter", "broker", "owner"] as const;

export default function Navbar({ bgColor = "bg-[#F4EBE1]" }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const currentRole = APP_ROLES.find((role) => pathname?.startsWith(`/${role}`)) || "renter";
  const isOwner = currentRole === "owner";
  const t = useTranslations("Navbar");

  const [query, setQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { profile, isLoading } = useProfile();
  const {
    suggestions,
    isLoading: isSuggestionsLoading,
    error: suggestionsError,
  } = useSearchSuggestions(isOwner ? "" : query); // don't hit renter suggestions API on owner pages
  const setOwnerQuery = useOwnerSearchSetter();

  const showSuggestions = !isOwner && isSearchFocused && query.trim().length > 0;
  const displayName = profile
    ? [profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
      profile.fullLegalName ||
      profile.email
    : "";

  // Renter-only: live debounced navigation to /renter/search as the person types.
  useEffect(() => {
    if (isOwner) return;

    const timer = setTimeout(() => {
      if (query.trim()) {
        router.push(`/renter/search?q=${encodeURIComponent(query.trim())}`);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, router, isOwner]);

  const handleSearch = () => {
    if (isOwner) {
      setOwnerQuery(query.trim());
      return;
    }
    if (query.trim()) {
      router.push(`/renter/search?q=${encodeURIComponent(query.trim())}`);
    } else {
      router.push("/renter/search");
    }
  };

  const handleSuggestionClick = (label: string) => {
    setQuery(label);
    setIsSearchFocused(false);
    router.push(`/renter/search?q=${encodeURIComponent(label)}`);
  };

  const placeholder = isOwner
    ? t("searchOwner")
    : t("searchRenter");

  return (
    <header
      className={`sticky top-0 z-30 px-8 py-4 flex items-center gap-4 ${bgColor}`}
    >
      <div className="flex-1 max-w-xl relative">
        <Search
          onClick={handleSearch}
          className="absolute start-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 cursor-pointer"
        />
        <input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setTimeout(() => setIsSearchFocused(false), 150)}
          className="w-full ps-11 pe-12 py-2.5 bg-white rounded-full text-sm text-gray-600 placeholder-gray-400 outline-none shadow-sm border border-gray-100 focus:border-[#C5A572] transition-colors"
        />

        {showSuggestions && (
          <div className="absolute inset-x-0 top-full mt-2 bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden z-40">
            {isSuggestionsLoading ? (
              <p className="px-4 py-3 text-sm text-gray-400">{t("searching")}</p>
            ) : suggestionsError ? (
              <p className="px-4 py-3 text-sm text-red-500">{suggestionsError}</p>
            ) : suggestions.length === 0 ? (
              <p className="px-4 py-3 text-sm text-gray-400">{t("noSuggestions")}</p>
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
                        className="w-full text-start px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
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

      <div className="ms-auto flex items-center gap-4">
        {/* Notifications Bell — links to Profile notifications page */}
        <button
          onClick={() => router.push(`/${currentRole}/profile/notification`)}
          className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer transition-colors relative"
          aria-label={t("notifications")}
        >
          <Bell className="w-5.5 h-5.5" />
        </button>

        <button className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 border-e border-gray-300 pe-2.5 cursor-pointer transition-colors">
          <Settings className="w-6 h-6" />
        </button>

        <div className="flex flex-col text-end">
          <p className="text-sm font-semibold text-[#1A1A1A] leading-tight">
            {isLoading ? "…" : displayName}
          </p>
          <p className="text-[11px] text-[#5E6470]">
            {t("personalAccount")}
          </p>
        </div>

        <div className="w-10 h-10 rounded-full cursor-pointer shadow-xl overflow-hidden bg-gray-200 shrink-0">
          <img
            src={profile?.avatarUrl || DEFAULT_AVATAR_URL}
            alt={t("avatar")}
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
