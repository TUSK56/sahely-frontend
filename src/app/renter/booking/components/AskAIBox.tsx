"use client";

import { useState } from "react";
import { Bot, Send } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

const QUICK_REPLIES = [
  "How does the pool heater work?",
  "Recommend dinner spots",
  "Checkout instructions",
];

export function AskAIBox() {
  const [message, setMessage] = useState("");
  const [thread, setThread] = useState<ChatMessage[]>([]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setThread((prev) => [
      ...prev,
      { role: "user", text: trimmed },
      {
        role: "assistant",
        text: "Thanks for the message! Our team will follow up shortly with details about your stay.",
      },
    ]);
    setMessage("");
  };

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5 flex flex-col gap-4">
      <div>
        <h3 className="text-[#1A1A1A] font-bold text-sm">Ask Sahely AI</h3>
        <p className="text-xs text-[#5E6470] mt-0.5">
          Specialist about this stay - Ask the expert
        </p>
      </div>

      <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
        <div className="flex items-start gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1B2A41] text-white">
            <Bot className="w-4 h-4" />
          </span>
          <p className="text-sm px-3.5 py-2 rounded-xl bg-[#F5F0E8] text-[#1A1A1A] max-w-[85%]">
            Hi there! I can help with the WiFi, the pool heater, nearby restaurants, or checkout
            steps. What do you need today?
          </p>
        </div>

        {thread.map((m, i) => (
          <div key={i} className={`flex items-start gap-2 ${m.role === "user" ? "justify-end" : ""}`}>
            {m.role === "assistant" && (
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1B2A41] text-white">
                <Bot className="w-4 h-4" />
              </span>
            )}
            <p
              className={`text-sm px-3.5 py-2 rounded-xl max-w-[85%] ${
                m.role === "user" ? "bg-[#1B2A41] text-white" : "bg-[#F5F0E8] text-[#1A1A1A]"
              }`}
            >
              {m.text}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {QUICK_REPLIES.map((q) => (
          <button
            key={q}
            onClick={() => send(q)}
            className="rounded-full border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-1.5 text-xs font-medium text-[#5E6470] transition-colors hover:border-[#1B2A41] hover:text-[#1B2A41] cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-full border border-[#EDEBE6] bg-[#FAFAF8] px-2 py-1.5">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(message)}
          placeholder="Ask anything about your stay..."
          className="flex-1 bg-transparent px-3 text-sm text-[#1A1A1A] placeholder-[#9CA3AF] outline-none"
        />
        <button
          onClick={() => send(message)}
          aria-label="Send message"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1B2A41] text-white hover:bg-[#243652] transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
