"use client";

import { Plus, History, Bookmark, User, Sparkles, Settings, MessageSquare, X } from "lucide-react";
import { useRouter } from "next/navigation";

export interface InquiryThread {
  id: string;
  title: string;
  timeLabel: string;
  unreadCount?: number;
}

interface ConciergeSidebarProps {
  recentInquiries: InquiryThread[];
  activeInquiryId: string | null;
  onInquirySelect: (id: string) => void;
  onNewInquiry: () => void;
  onBookTour?: () => void;
  userRole?: "renter" | "owner" | "broker";
  onClose?: () => void;
}

export default function ConciergeSidebar({
  recentInquiries,
  activeInquiryId,
  onInquirySelect,
  onNewInquiry,
  onBookTour,
  userRole = "renter",
  onClose,
}: ConciergeSidebarProps) {
  const router = useRouter();

  const navItems = userRole === "broker"
    ? [
        { label: "Referred Properties", icon: History, onClick: () => router.push("/broker/referred") },
        { label: "Portfolio", icon: Bookmark, onClick: () => router.push("/broker/portfolio") },
        { label: "Profile", icon: User, onClick: () => router.push("/broker/profile") },
      ]
    : [
        { label: "Past Rentals", icon: History, onClick: () => router.push(`/${userRole}/booking`) },
        { label: "Saved Properties", icon: Bookmark, onClick: () => router.push(`/${userRole}/wishlist`) },
        { label: "Profile", icon: User, onClick: () => router.push(`/${userRole}/profile`) },
      ];

  return (
    <div className="w-[280px] max-w-[85vw] border-r border-[#1B2A41]/10 bg-white flex flex-col h-full shrink-0 select-none">
      {/* Sidebar Header */}
      <div className="px-6 pt-7 pb-6 flex items-center justify-between">
        <div>
          <h2 className="text-[21px] font-extrabold text-[#C5A572] leading-tight font-serif tracking-tight">
            Sahely Concierge
          </h2>
          <p className="text-[11px] font-semibold text-[#9AA1AC] tracking-wider uppercase mt-1">
            Premium Assistant
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="md:hidden p-1.5 text-[#9AA1AC] hover:text-[#1B2A41] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            title="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Action: New Inquiry */}
      <div className="px-6 mb-4">
        <button
          onClick={onNewInquiry}
          className="w-full flex items-center gap-2.5 px-4 py-3.5 rounded-xl border border-[#C5A572]/30 text-[#C5A572] hover:bg-[#C5A572]/5 transition-all text-sm font-bold cursor-pointer group"
        >
          <div className="w-5 h-5 rounded-md bg-[#C5A572]/10 flex items-center justify-center text-[#C5A572] group-hover:bg-[#C5A572]/20 transition-colors">
            <Plus className="w-3.5 h-3.5" />
          </div>
          New Inquiry
        </button>
      </div>

      {/* Main Nav Items */}
      <div className="px-4 flex flex-col gap-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              onClick={item.onClick}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-medium text-[#5E6470] hover:text-[#1A1A1A] hover:bg-gray-50/80 transition-all cursor-pointer text-left"
            >
              <Icon className="w-4.5 h-4.5 text-[#9AA1AC]" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Recent Inquiries Section */}
      <div className="flex-1 flex flex-col mt-7 overflow-hidden px-4">
        <p className="text-[10px] font-extrabold tracking-widest text-[#9AA1AC] uppercase px-4 mb-2.5">
          Recent Inquiries
        </p>
        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-1">
          {recentInquiries.map((thread) => {
            const isActive = thread.id === activeInquiryId;
            return (
              <button
                key={thread.id}
                onClick={() => onInquirySelect(thread.id)}
                className={`w-full text-left px-4 py-3.5 rounded-xl transition-all flex flex-col gap-1.5 cursor-pointer border ${
                  isActive
                    ? "bg-[#C5A572]/10 border-[#C5A572]/30 text-[#1B2A41]"
                    : "bg-transparent border-transparent text-[#1A1A1A] hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <MessageSquare className={`w-3.5 h-3.5 ${isActive ? "text-[#C5A572]" : "text-[#9AA1AC]"}`} />
                  <span className="font-bold text-[13px] truncate flex-1 leading-none pt-0.5">
                    {thread.title}
                  </span>
                  {!!thread.unreadCount && thread.unreadCount > 0 && (
                    <span className="bg-[#C5A572] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {thread.unreadCount}
                    </span>
                  )}
                </div>
                <span className="text-[10.5px] text-[#9AA1AC] font-medium pl-5.5 leading-none">
                  {thread.timeLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Book a Tour Button Pinned */}
      <div className="px-6 pt-4 pb-2">
        <button
          onClick={onBookTour}
          className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl bg-[#1B2A41] hover:bg-[#243652] text-white text-[12.5px] font-extrabold transition-all cursor-pointer shadow-md shadow-[#1B2A41]/10 hover:shadow-lg active:scale-[0.98]"
        >
          <Sparkles className="w-4 h-4 text-[#C5A572]" />
          {userRole === "broker" ? "Refer a Property" : "Book a Tour"}
        </button>
      </div>

      {/* Footer Links */}
      <div className="border-t border-[#1B2A41]/5 px-6 py-4 flex flex-col gap-2 bg-gray-50/50">
        <button
          onClick={() => router.push(`/${userRole}/profile`)}
          className="flex items-center gap-2.5 text-xs text-[#5E6470] hover:text-[#1A1A1A] transition-colors cursor-pointer text-left py-1"
        >
          <Settings className="w-3.5 h-3.5 text-[#9AA1AC]" />
          Settings
        </button>
      </div>
    </div>
  );
}
