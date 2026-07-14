"use client";

import { ReactNode } from "react";
import Image from "next/image";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import PropertyCard, { PropertyDetails } from "./PropertyCard";

export interface Message {
  id: string;
  sender: "ai" | "user";
  text?: string;
  propertyRecommendation?: PropertyDetails;
  createdAt: string;
}

interface MessageBubbleProps {
  message: Message;
  userAvatar?: string;
  onCheckDates?: (propertyId: string) => void;
  onDetails?: (propertyId: string) => void;
}

const DEFAULT_USER_AVATAR = "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80";

export default function MessageBubble({
  message,
  userAvatar = DEFAULT_USER_AVATAR,
  onCheckDates,
  onDetails,
}: MessageBubbleProps) {
  const isAI = message.sender === "ai";
  const formattedTime = new Date(message.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={`flex items-start gap-3 w-full mb-1 ${
        isAI ? "justify-start" : "justify-end"
      }`}
    >
      {/* AI Avatar (left side of bubble) */}
      {isAI && (
        <div className="w-8 h-8 rounded-full border border-gray-100 bg-white flex items-center justify-center shrink-0 shadow-sm mt-1">
          <Image
            src={sahelyLogo}
            alt="Sahely logo"
            width={18}
            height={18}
            className="object-contain"
          />
        </div>
      )}

      {/* Message Content Container */}
      <div className={`flex flex-col max-w-[75%] ${isAI ? "items-start" : "items-end"}`}>
        {/* Bubble */}
        {message.text && (
          <div
            className={`px-5 py-4 rounded-[20px] text-[13.5px] leading-relaxed shadow-sm ${
              isAI
                ? "bg-[#1B2A41] text-white rounded-tl-sm"
                : "bg-[#D5BE92] text-[#1B2A41] font-medium rounded-tr-sm"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Embedded Property Card if any */}
        {message.propertyRecommendation && (
          <PropertyCard
            property={message.propertyRecommendation}
            onCheckDates={onCheckDates}
            onDetails={onDetails}
          />
        )}

        {/* Timestamp */}
        <span className="text-[10px] text-[#9AA1AC] font-medium mt-1.5 px-1">
          {formattedTime}
        </span>
      </div>

      {/* User Avatar (right side of bubble) */}
      {!isAI && (
        <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-white shadow-sm mt-1">
          <img
            src={userAvatar || DEFAULT_USER_AVATAR}
            alt="You"
            className="w-full h-full object-cover"
          />
        </div>
      )}
    </div>
  );
}
