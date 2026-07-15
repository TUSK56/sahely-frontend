"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MoreVertical } from "lucide-react";
import ConciergeSidebar, { InquiryThread } from "@/src/app/(concierge)/renter/support/components/ConciergeSidebar";
import ChatThread from "@/src/app/(concierge)/renter/support/components/ChatThread";
import ChatInput from "@/src/app/(concierge)/renter/support/components/ChatInput";
import { Message } from "@/src/app/(concierge)/renter/support/components/MessageBubble";

// Mock luxury pool villa image from Unsplash
const VILLA_IMAGE_1 = "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80";
const VILLA_IMAGE_2 = "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=600&q=80";

const INITIAL_INQUIRIES: InquiryThread[] = [
  { id: "inq-1", title: "Villa Azur Availability", timeLabel: "2 hours ago" },
  { id: "inq-2", title: "Booking Cancellation Policy", timeLabel: "Yesterday" },
  { id: "inq-3", title: "Concierge Services", timeLabel: "3 days ago" },
];

const INITIAL_MESSAGES: Message[] = [
  {
    id: "msg-1",
    sender: "ai",
    text: "Marhaba! Welcome to Sahely. I am your personal AI Concierge for the North Coast. How can I make your retreat unforgettable today?",
    createdAt: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
  },
  {
    id: "msg-2",
    sender: "user",
    text: "I'm looking for a premium 4-bedroom villa in Almaza Bay for the first week of August. Do you have any recommendations with a private pool?",
    createdAt: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
  },
  {
    id: "msg-3",
    sender: "ai",
    text: "Excellent choice. Almaza Bay is breathtaking in August. I've curated three exclusive beachfront villas that match your requirements. Here is the top recommendation:",
    propertyRecommendation: {
      id: "prop-azur",
      title: "Villa Azur - Beachfront",
      image: VILLA_IMAGE_1,
      beds: 4,
      privacy: "Private Pool",
      price: 1200,
      currency: "$",
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 1).toISOString(),
  },
];

export type ConciergeRole = "renter" | "owner" | "broker";

export default function OwnerConciergePage({ role = "owner" }: { role?: ConciergeRole }) {
  const router = useRouter();
  const [inquiries, setInquiries] = useState<InquiryThread[]>(INITIAL_INQUIRIES);
  const [activeInquiryId, setActiveInquiryId] = useState<string | null>("inq-1");
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [isTyping, setIsTyping] = useState(false);
  const [quickReplies, setQuickReplies] = useState<string[]>([
    "Show more like this",
    "Change dates",
    "Speak to Human",
  ]);

  // Handler for sending user messages
  const handleSendMessage = (text: string) => {
    const userMsg: Message = {
      id: crypto.randomUUID(),
      sender: "user",
      text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    // Handle responses dynamically based on input
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      let reply: Message;

      const lowerText = text.toLowerCase();

      if (lowerText.includes("show more") || lowerText.includes("more like this")) {
        reply = {
          id: crypto.randomUUID(),
          sender: "ai",
          text: "Here is another gorgeous villa in Almaza Bay that is available for your dates. It features premium panoramic ocean views and state-of-the-art automation:",
          propertyRecommendation: {
            id: "prop-mirasol",
            title: "Mirasol Beachfront Villa",
            image: VILLA_IMAGE_2,
            beds: 5,
            privacy: "Private Infinity Pool",
            price: 1550,
            currency: "$",
          },
          createdAt: new Date().toISOString(),
        };
        setQuickReplies(["Change dates", "Speak to Human"]);
      } else if (lowerText.includes("change dates") || lowerText.includes("dates")) {
        reply = {
          id: crypto.randomUUID(),
          sender: "ai",
          text: "Absolutely. I can search for different dates. What specific check-in and check-out dates would you like to explore instead?",
          createdAt: new Date().toISOString(),
        };
        setQuickReplies(["Back to first week of August", "Speak to Human"]);
      } else if (lowerText.includes("speak to human") || lowerText.includes("human") || lowerText.includes("sos")) {
        reply = {
          id: crypto.randomUUID(),
          sender: "ai",
          text: "Redirecting you to our priority live human support support line. One moment please...",
          createdAt: new Date().toISOString(),
        };
        setTimeout(() => {
          router.push(`/${role}/support/sos`);
        }, 1200);
      } else {
        reply = {
          id: crypto.randomUUID(),
          sender: "ai",
          text: "I appreciate your message! I'm here as your premium North Coast concierge. Let me know if you would like me to check booking dates or details for Villa Azur.",
          createdAt: new Date().toISOString(),
        };
      }

      setMessages((prev) => [...prev, reply]);
    }, 1500);
  };

  // Quick replies handler
  const handleQuickReply = (text: string) => {
    handleSendMessage(text);
  };

  // Start a new inquiry thread
  const handleNewInquiry = () => {
    const newId = `inq-${Date.now()}`;
    const newThread: InquiryThread = {
      id: newId,
      title: `Inquiry #${inquiries.length + 1}`,
      timeLabel: "Just now",
    };
    setInquiries((prev) => [newThread, ...prev]);
    setActiveInquiryId(newId);
    setMessages([
      {
        id: crypto.randomUUID(),
        sender: "ai",
        text: role === "broker"
          ? "Marhaba! How can I help with your referred properties, commissions, or client leads today?"
          : "Marhaba! Start a new conversation. How can I assist you with your luxury properties or stays today?",
        createdAt: new Date().toISOString(),
      },
    ]);
    setQuickReplies(["Search Almaza Bay", "Check Booking Policy", "Speak to Human"]);
  };

  // Select a past thread
  const handleSelectInquiry = (id: string) => {
    setActiveInquiryId(id);
    const selected = inquiries.find((i) => i.id === id);
    if (selected) {
      setMessages([
        {
          id: crypto.randomUUID(),
          sender: "ai",
          text: `Loading your inquiry for "${selected.title}"...`,
          createdAt: new Date().toISOString(),
        },
        {
          id: crypto.randomUUID(),
          sender: "user",
          text: `Looking for updates on ${selected.title}.`,
          createdAt: new Date().toISOString(),
        },
        {
          id: crypto.randomUUID(),
          sender: "ai",
          text: "We are currently holding your requested slot. Here is the premium beachfront villa recommendation card for your review:",
          propertyRecommendation: {
            id: "prop-azur",
            title: "Villa Azur - Beachfront",
            image: VILLA_IMAGE_1,
            beds: 4,
            privacy: "Private Pool",
            price: 1200,
            currency: "$",
          },
          createdAt: new Date().toISOString(),
        },
      ]);
      setQuickReplies(["Show more like this", "Speak to Human"]);
    }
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

  return (
    <div className="min-h-screen flex flex-col bg-[#F4EBE1] premium-dashboard overflow-hidden h-screen">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap');
        .premium-dashboard { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        .serif-title { font-family: 'Playfair Display', 'Georgia', serif; }
      `}</style>

      {/* Concierge Split Workspace */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Left Side: Sidebar */}
        <ConciergeSidebar
          recentInquiries={inquiries}
          activeInquiryId={activeInquiryId}
          onInquirySelect={handleSelectInquiry}
          onNewInquiry={handleNewInquiry}
          onBookTour={handleBookTour}
          userRole={role}
        />

        {/* Right Side: Main Chat Interface */}
        <div className="flex-1 flex flex-col bg-white overflow-hidden h-full relative">
          
          {/* Chat Panel Header */}
          <div className="px-6 py-4.5 border-b border-[#1B2A41]/5 flex items-center justify-between select-none">
            <div className="flex items-center gap-3">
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

            {/* Quick Actions (Search, Menu) */}
            <div className="flex items-center gap-1">
              <button className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-50 text-[#5E6470] hover:text-[#1B2A41] transition-colors cursor-pointer">
                <Search className="w-4.5 h-4.5" />
              </button>
              <button className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-50 text-[#5E6470] hover:text-[#1B2A41] transition-colors cursor-pointer">
                <MoreVertical className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          {/* Chat Messages Log */}
          <ChatThread
            messages={messages}
            isTyping={isTyping}
            quickReplies={quickReplies}
            onQuickReplyClick={handleQuickReply}
            onCheckDates={handlePropertyCheckDates}
            onDetails={handlePropertyDetails}
          />

          {/* Bottom Chat Input */}
          <ChatInput
            onSend={handleSendMessage}
            disabled={isTyping}
          />
        </div>
      </div>
    </div>
  );
}
