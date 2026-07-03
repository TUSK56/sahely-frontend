"use client";

import { useState, useEffect } from "react";                          // ⬅️ ضيف useEffect
import { useRouter } from "next/navigation";
import { Search, Settings } from "lucide-react";

interface NavbarProps {
  bgColor?: string;
}

export default function Navbar({ bgColor = "bg-[#FAFAF8]" }: NavbarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {                                                    // ⬅️ سطر جديد بالكامل
    const timer = setTimeout(() => {
      if (query.trim()) {
        router.push(`/renter/search?q=${encodeURIComponent(query.trim())}`);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, router]);

  const handleSearch = () => {
    if (query.trim()) {
      router.push(`/renter/search?q=${encodeURIComponent(query.trim())}`);
    } else {
      router.push("/renter/search");
    }
  };

  return (
    <header className={`sticky top-0 z-30 backdrop-blur px-8 py-4 flex items-center gap-4 ${bgColor}/95`}>
      <div className="flex-1 max-w-xl relative">
        <Search
          onClick={handleSearch}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 cursor-pointer"
        />
        <input
          type="text"
          placeholder="Search destinations, resorts, or villas"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className="w-full pl-11 pr-12 py-2.5 bg-white rounded-full text-sm text-gray-600 placeholder-gray-400 outline-none shadow-sm border border-gray-100 focus:border-[#C5A572] transition-colors"
        />
      </div>

      <div className="ml-auto flex items-center gap-4">
        <button className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 border-r border-gray-300 pr-2.5 cursor-pointer transition-colors">
          <Settings className="w-6 h-6" />
        </button>

        <div className="flex flex-col text-right">
          <p className="text-sm font-semibold text-[#1A1A1A] leading-tight">
            Tokayasser
          </p>
          <p className="text-[11px] text-[#5E6470]">
            Personal account
          </p>
        </div>

        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 shrink-0">
          <img
            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80"
            alt="Avatar"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </header>
  );
}