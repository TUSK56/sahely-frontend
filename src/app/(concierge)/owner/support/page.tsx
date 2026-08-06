"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, AlertCircle, RefreshCw, X, Menu } from "lucide-react";
import ConciergeSidebar from "@/src/app/(concierge)/renter/support/components/ConciergeSidebar";
import ChatThread from "@/src/app/(concierge)/renter/support/components/ChatThread";
import ChatInput from "@/src/app/(concierge)/renter/support/components/ChatInput";
import Loader from "@/src/components/ui/loader";
import { useChatbotConversation } from "@/src/app/(concierge)/renter/support/hooks/useChatbotConversation";
import { useProfile } from "@/src/features/hooks/useProfile";

export type ConciergeRole = "renter" | "owner" | "broker";

export default function OwnerConciergePage({ role = "owner" }: { role?: ConciergeRole }) {
  const router = useRouter();
  const { profile } = useProfile();
  const {
    conversations,
    activeConversationId,
    messages,
    loading,
    sending,
    isTyping,
    error,
    handleSendMessage,
    handleSelectInquiry,
    handleNewInquiry,
    retryInit,
  } = useChatbotConversation(role);

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [quickReplies, setQuickReplies] = useState<string[]>([
    "Search Almaza Bay",
    "Check Booking Policy",
  ]);

  const onQuickReplyClick = (text: string) => {
    if (text.toLowerCase().includes("human") || text.toLowerCase().includes("sos")) {
      router.push(`/${role}/support/sos`);
      return;
    }
    handleSendMessage(text);
  };

  const handleBookTour = () => {
    handleSendMessage(role === "broker" ? "I want to refer a property." : "I want to book a property tour.");
  };

  const handlePropertyCheckDates = (propertyId: string) => {
    handleSendMessage(`Check availability dates for property: ${propertyId}`);
  };

  const handlePropertyDetails = (propertyId: string) => {
    router.push(role === "broker" ? `/broker/referred/${propertyId}` : `/${role}/properties/${propertyId}`);
  };

  const filteredMessages = searchQuery.trim()
    ? messages.filter((m) => m.text.toLowerCase().includes(searchQuery.trim().toLowerCase()))
    : messages;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4EBE1] premium-dashboard overflow-hidden h-screen">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap');
        .premium-dashboard { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        .serif-title { font-family: 'Playfair Display', 'Georgia', serif; }
      `}</style>

      {/* Concierge Split Workspace */}
      <div className="flex-1 flex overflow-hidden min-h-0 relative">
        {/* Left Side: Sidebar (Desktop) */}
        <div className="hidden md:flex h-full">
          <ConciergeSidebar
            recentInquiries={conversations}
            activeInquiryId={activeConversationId}
            onInquirySelect={(id) => {
              setIsSearchOpen(false);
              setSearchQuery("");
              handleSelectInquiry(id);
            }}
            onNewInquiry={() => {
              setIsSearchOpen(false);
              setSearchQuery("");
              handleNewInquiry();
            }}
            onBookTour={handleBookTour}
            userRole={role}
          />
        </div>

        {/* Mobile Sidebar Overlay / Drawer */}
        {isMobileSidebarOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
              onClick={() => setIsMobileSidebarOpen(false)}
            />
            {/* Drawer Content */}
            <div className="relative z-10 w-[280px] max-w-[85vw] bg-white h-full shadow-2xl flex flex-col">
              <ConciergeSidebar
                recentInquiries={conversations}
                activeInquiryId={activeConversationId}
                onInquirySelect={(id) => {
                  setIsSearchOpen(false);
                  setSearchQuery("");
                  handleSelectInquiry(id);
                  setIsMobileSidebarOpen(false);
                }}
                onNewInquiry={() => {
                  setIsSearchOpen(false);
                  setSearchQuery("");
                  handleNewInquiry();
                  setIsMobileSidebarOpen(false);
                }}
                onBookTour={() => {
                  handleBookTour();
                  setIsMobileSidebarOpen(false);
                }}
                userRole={role}
                onClose={() => setIsMobileSidebarOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Right Side: Main Chat Interface */}
        <div className="flex-1 flex flex-col bg-white overflow-hidden h-full relative">
          {/* Chat Panel Header */}
          <div className="px-4 md:px-6 py-4 border-b border-[#1B2A41]/5 flex items-center justify-between select-none">
            <div className="flex items-center gap-3">
              {/* Mobile Sidebar Menu Button */}
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                title="Open menu"
                className="md:hidden p-2 -ml-1 text-[#5E6470] hover:text-[#1B2A41] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Agent Badge/Title */}
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-extrabold text-[#1B2A41] leading-tight tracking-tight">
                    Sahely AI Concierge
                  </h1>
                  <span className="bg-[#EDE4D3] text-[#C5A572] text-[8.5px] font-extrabold px-2 py-0.5 rounded-md tracking-widest uppercase">
                    Expert
                  </span>
                </div>
                {/* Active Indicator */}
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[11.5px] text-[#9AA1AC] font-medium leading-none">
                    Online & ready to assist
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions (Search) */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setIsSearchOpen((prev) => !prev);
                  if (isSearchOpen) setSearchQuery("");
                }}
                title="Search messages in conversation"
                className={`w-9 h-9 flex items-center justify-center rounded-full transition-colors cursor-pointer ${
                  isSearchOpen
                    ? "bg-[#C5A572]/20 text-[#C5A572]"
                    : "hover:bg-gray-50 text-[#5E6470] hover:text-[#1B2A41]"
                }`}
              >
                <Search className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          {/* In-Conversation Message Search Bar */}
          {isSearchOpen && (
            <div className="px-6 py-2.5 bg-[#F9F7F4] border-b border-[#1B2A41]/10 flex items-center gap-3 animate-fadeIn">
              <Search className="w-4 h-4 text-[#9AA1AC] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search messages in this conversation..."
                autoFocus
                className="flex-1 bg-transparent text-xs text-[#1B2A41] outline-none placeholder-gray-400 font-medium"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="text-xs text-[#9AA1AC] hover:text-[#1B2A41] font-semibold cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                onClick={() => {
                  setIsSearchOpen(false);
                  setSearchQuery("");
                }}
                className="p-1 hover:bg-gray-200/60 rounded-full text-[#5E6470] hover:text-[#1B2A41] transition-colors cursor-pointer"
                title="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Loading state banner/spinner */}
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-[#F4EBE1]/30 p-6">
              <Loader size="md" />
              <p className="text-xs text-[#9AA1AC] mt-3 font-medium">
                Loading support conversation...
              </p>
            </div>
          ) : (
            <>
              {/* Error banner if any */}
              {error && (
                <div className="bg-red-50 border-b border-red-100 px-6 py-3 flex items-center justify-between text-xs text-red-600">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                    <span>{error}</span>
                  </div>
                  <button
                    onClick={retryInit}
                    className="flex items-center gap-1 text-red-700 hover:text-red-900 font-bold ml-4 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" /> Retry
                  </button>
                </div>
              )}

              {/* Chat Messages Log */}
              <ChatThread
                messages={filteredMessages}
                userAvatar={profile?.avatarUrl || undefined}
                isTyping={isTyping}
                quickReplies={quickReplies}
                onQuickReplyClick={onQuickReplyClick}
                onCheckDates={handlePropertyCheckDates}
                onDetails={handlePropertyDetails}
              />

              {/* Bottom Chat Input */}
              <ChatInput
                onSend={handleSendMessage}
                disabled={sending || isTyping}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
