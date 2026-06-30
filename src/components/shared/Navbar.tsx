import { Search, Settings } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 bg-[#FAFAF8]/95 backdrop-blur flex items-center gap-3 px-4 pl-14 py-4 sm:px-6 sm:pl-6 lg:px-8 lg:pl-8">
      {/* Search bar — grows to fill available space */}
      <div className="flex-1 max-w-xl min-w-0 relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search destinations, resorts, or villas"
          className="w-full pl-11 pr-4 py-2.5 bg-white rounded-full text-sm text-gray-600 placeholder-gray-400 outline-none shadow-sm border border-gray-100 focus:border-[#C5A572] transition-colors"
        />
      </div>

      {/* Right section */}
      <div className="ml-auto flex items-center gap-2 sm:gap-4 shrink-0">
        <button className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 sm:border-r sm:border-gray-300 sm:pr-2.5 cursor-pointer transition-colors">
          <Settings className="w-6 h-6" />
        </button>

        {/* Name + account label — hidden on small screens */}
        <div className="hidden sm:flex flex-col text-right">
          <p className="text-sm font-semibold text-[#1A1A1A] leading-tight">Tokayasser</p>
          <p className="text-[11px] text-[#5E6470]">Personal account</p>
        </div>

        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden bg-gray-200 shrink-0">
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
