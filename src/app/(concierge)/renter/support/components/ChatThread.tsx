"use client";

import { useEffect, useRef } from "react";
import { Search } from "lucide-react";
import MessageBubble, { Message } from "./MessageBubble";
import QuickReplyChips from "./QuickReplyChips";
import Loader from "@/src/components/ui/loader";

interface ChatThreadProps {
  messages: Message[];
  userAvatar?: string;
  isTyping?: boolean;
  onCheckDates?: (propertyId: string) => void;
  onDetails?: (propertyId: string) => void;
  quickReplies?: string[];
  onQuickReplyClick?: (text: string) => void;
}

export default function ChatThread({
  messages,
  userAvatar,
  isTyping = false,
  onCheckDates,
  onDetails,
  quickReplies,
  onQuickReplyClick,
}: ChatThreadProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isTyping, quickReplies]);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-5 w-full bg-[#F4EBE1]/30 select-text"
    >
      {messages.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-12 text-center text-[#9AA1AC]">
          <Search className="w-8 h-8 mb-2 opacity-40 text-[#C5A572]" />
          <p className="text-sm font-bold text-[#1B2A41]">No messages found</p>
          <p className="text-xs mt-1">Try searching with a different term.</p>
        </div>
      ) : (
        messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            userAvatar={userAvatar}
            onCheckDates={onCheckDates}
            onDetails={onDetails}
          />
        ))
      )}

      {/* Typing Indicator */}
      {isTyping && (
        <div className="flex items-center gap-3 w-full justify-start animate-pulse">
          <div className="w-8 h-8 rounded-full border border-gray-100 bg-white flex items-center justify-center shrink-0 shadow-sm mt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A572]" />
          </div>
          <div className="px-5 py-3.5 rounded-[20px] rounded-tl-sm bg-[#1B2A41] text-white flex items-center gap-1.5 shadow-sm text-xs font-semibold">
            <span>AI Concierge is typing</span>
            <Loader size="sm" variant="white" />
          </div>
        </div>
      )}

      {/* Quick Replies below the last message */}
      {quickReplies && quickReplies.length > 0 && !isTyping && (
        <div className="flex justify-start pl-11 w-full">
          <QuickReplyChips
            chips={quickReplies}
            onChipClick={onQuickReplyClick!}
          />
        </div>
      )}
    </div>
  );
}
