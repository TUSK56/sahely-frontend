import { Search, Settings } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 bg-[#FAFAF8]/95 backdrop-blur px-8 py-4 flex items-center gap-4 border-b border-gray-100">
      <div className="flex-1 max-w-2xl relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input type="text" placeholder="Search destinations, resorts, or villas"
          className="w-full pl-11 pr-12 py-2.5 bg-white rounded-full text-sm text-gray-600 placeholder-gray-400 outline-none shadow-sm border border-gray-100 focus:border-[#C5A572] transition-colors" />
        <button className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600">
          <Settings className="w-4 h-4" />
        </button>
      </div>
      <div className="ml-auto flex items-center gap-3">
        <div className="flex flex-col text-right">
          <p className="text-sm font-semibold text-[#1A1A1A] leading-tight">Tokayasser</p>
          <p className="text-[11px] text-[#5E6470]">Personal account</p>
        </div>
        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 shrink-0">
          <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80" alt="Avatar" className="w-full h-full object-cover" />
        </div>
      </div>
    </header>
  );
}
