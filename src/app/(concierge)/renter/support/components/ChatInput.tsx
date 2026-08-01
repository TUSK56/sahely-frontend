"use client";

import { Plus, Mic, Image as ImageIcon, Send } from "lucide-react";
import { useState, useEffect, useRef, KeyboardEvent } from "react";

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
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        setSpeechSupported(true);
      }
    }
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, []);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setIsListening(false);
    }
    onSend(trimmed);
    setText("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  const toggleSpeechRecognition = () => {
    if (onMicClick) {
      onMicClick();
    }

    if (!speechSupported) return;

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript.trim()) {
          setText((prev) => {
            const base = prev.trim();
            // If already ends with current transcript segment, keep as is
            if (base.endsWith(transcript.trim())) return prev;
            return base ? `${base} ${transcript.trim()}` : transcript.trim();
          });
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error("Failed to start speech recognition:", err);
      setIsListening(false);
    }
  };

  return (
    <div className="bg-[#F4EBE1] border-t border-[#1B2A41]/5 px-6 py-4 flex items-center gap-3 w-full sticky bottom-0 z-20">
      {/* Input Pill Container */}
      <div className={`flex-1 bg-white rounded-full border py-1.5 px-4 flex items-center gap-3 shadow-sm transition-all ${
        isListening ? "border-[#D6392E] ring-2 ring-[#D6392E]/20" : "border-[#EDEBE6] focus-within:border-[#C5A572]"
      }`}>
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
          placeholder={isListening ? "Listening... Speak now" : placeholder}
          disabled={disabled}
          className="flex-1 bg-transparent border-none outline-none text-[13.5px] text-[#1A1A1A] placeholder-gray-400 py-2.5 disabled:opacity-50"
        />

        {/* Mic Action */}
        <button
          type="button"
          onClick={toggleSpeechRecognition}
          disabled={!speechSupported || disabled}
          title={speechSupported ? (isListening ? "Stop recording" : "Start voice input") : "Voice input is not supported in this browser"}
          className={`w-8.5 h-8.5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            isListening
              ? "bg-[#D6392E] text-white animate-pulse shadow-md"
              : speechSupported
              ? "hover:bg-gray-100 text-[#5E6470]"
              : "opacity-40 text-gray-300 cursor-not-allowed"
          }`}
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
