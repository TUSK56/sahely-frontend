"use client";

import { Plus, Mic, Image as ImageIcon, Send } from "lucide-react";
import { useState, KeyboardEvent } from "react";

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
  onAttachClick?: () => void;
  onImageUploadClick?: () => void;
  onMicClick?: () => void;
}

export default function ChatInput({
  onSend,
  disabled = false,
  placeholder = "Type your request...",
  onAttachClick,
  onImageUploadClick,
  onMicClick,
}: ChatInputProps) {
  const [text, setText] = useState("");

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  return (
    <div className="bg-[#F4EBE1] border-t border-[#1B2A41]/5 px-6 py-4 flex items-center gap-3 w-full sticky bottom-0 z-20">
      {/* Input Pill Container */}
      <div className="flex-1 bg-white rounded-full border border-[#EDEBE6] py-1.5 px-4 flex items-center gap-3 shadow-sm focus-within:border-[#C5A572] transition-colors">
        {/* Attach Button */}
        <button
          type="button"
          onClick={onAttachClick}
          className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-[#5E6470] cursor-pointer transition-colors"
        >
          <Plus className="w-4.5 h-4.5" />
        </button>

        {/* Text Input */}
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className="flex-1 bg-transparent border-none outline-none text-[13.5px] text-[#1A1A1A] placeholder-gray-400 py-2.5 disabled:opacity-50"
        />

        {/* Mic Action */}
        <button
          type="button"
          onClick={onMicClick}
          className="w-8.5 h-8.5 rounded-full hover:bg-gray-100 flex items-center justify-center text-[#5E6470] cursor-pointer transition-colors"
        >
          <Mic className="w-4 h-4" />
        </button>

        {/* Image Upload Action */}
        <button
          type="button"
          onClick={onImageUploadClick}
          className="w-8.5 h-8.5 rounded-full hover:bg-gray-100 flex items-center justify-center text-[#5E6470] cursor-pointer transition-colors"
        >
          <ImageIcon className="w-4 h-4" />
        </button>

        {/* Send Action */}
        <button
          type="button"
          onClick={handleSend}
          disabled={!text.trim() || disabled}
          className="w-9 h-9 rounded-full bg-[#C5A572] hover:bg-[#b59562] disabled:opacity-40 disabled:hover:bg-[#C5A572] flex items-center justify-center text-white cursor-pointer transition-colors shadow-sm active:scale-95 shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
