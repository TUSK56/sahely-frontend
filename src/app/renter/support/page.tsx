"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Phone, Paperclip, Image as ImageIcon, Send, Trash2 } from "lucide-react";
import { apiFetch } from "@/src/lib/api/client";

interface ChatMessage {
  id: string;
  sender: "support" | "user";
  text?: string;
  attachment?: { type: "image"; url: string; label: string };
  createdAt: string;
  isRead: boolean;
}

async function chatFetch(path: string, options: RequestInit = {}) {
  // apiFetch من client.ts بيتعامل مع الـ Authorization header
  // وبيعمل auto-refresh للـ access token لو انتهت صلاحيته.
  return apiFetch(`/chat${path}`, {
    ...options,
    cache: "no-store",
  });
}

function normalizeMessage(raw: any): ChatMessage {
  return {
    id: raw.id || raw._id || crypto.randomUUID(),
    // senderRole ممكن يكون USER/ADMIN/OWNER/BROKER/RENTER
    // أي حاجة مش ADMIN معناها إنها رسالتي أنا، مش رسالة الـ support
    sender: raw.senderRole === "ADMIN" ? "support" : "user",
    text: raw.message || raw.text || raw.content,
    attachment: raw.attachmentUrl
      ? { type: "image", url: raw.attachmentUrl, label: raw.attachmentLabel || "Photo" }
      : undefined,
    createdAt: raw.createdAt || new Date().toISOString(),
    isRead: raw.isRead ?? true,
  };
}

export default function SOSLiveSupportPage() {
  const router = useRouter();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const scrollRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);
  const unreadPollRef = useRef<NodeJS.Timeout | null>(null);
  const markedReadRef = useRef<Set<string>>(new Set());

  const fetchUnreadCount = useCallback(async () => {
    try {
      const data = await chatFetch(`/unread-count`);
      const count = data?.data?.count ?? data?.count ?? 0;
      setUnreadCount(count);
    } catch (e) {
      console.error("fetchUnreadCount error", e);
    }
  }, []);

  // Mark any not-yet-read support messages as read on the backend,
  // so the Sidebar's unread badge reflects reality instead of just being cleared locally
  const markMessagesAsRead = useCallback(async (list: ChatMessage[]) => {
    const idsToMark = list
      .filter((m) => m.sender === "support" && !m.isRead && !markedReadRef.current.has(m.id))
      .map((m) => m.id);

    if (!idsToMark.length) return;

    // Mark optimistically first to avoid duplicate calls if this fires again quickly
    idsToMark.forEach((id) => markedReadRef.current.add(id));

    try {
      await apiFetch(`/chat/messages/read`, {
        method: "PUT",
        cache: "no-store",
        body: JSON.stringify({ messageIds: idsToMark }),
      });
      fetchUnreadCount();
    } catch (e) {
      // Revert so we retry on the next poll if the call failed
      idsToMark.forEach((id) => markedReadRef.current.delete(id));
      console.error("markMessagesAsRead error", e);
    }
  }, [fetchUnreadCount]);

  const fetchMessages = useCallback(async (id: string) => {
    try {
      const data = await chatFetch(`/conversations/${id}/messages`);
      let list = Array.isArray(data)
        ? data
        : data?.data?.data || data?.data?.messages || data?.messages || [];
      list = [...list].reverse();
      if (list.length) {
        const normalized = list.map(normalizeMessage);
        setMessages(normalized);
        markMessagesAsRead(normalized);
      }
    } catch (e) {
      console.error("fetchMessages error", e);
    }
  }, [markMessagesAsRead]);

  // Create a new conversation as soon as the page loads
  useEffect(() => {
    let mounted = true;

    async function initConversation() {
      try {
        setLoading(true);
        const initialMessage =
          "Hi, I need urgent support regarding my property.";

        const created = await chatFetch("/conversations", {
          method: "POST",
          body: JSON.stringify({ message: initialMessage }),
        });

        const id = created?.id || created?._id || created?.data?.id || created?.conversation?.id;
        if (!mounted || !id) return;
        setConversationId(id);

        setMessages([
          {
            id: crypto.randomUUID(),
            sender: "user",
            text: initialMessage,
            createdAt: new Date().toISOString(),
          },
        ]);

        await fetchMessages(id);
      } catch (e: any) {
        if (mounted) setError(e.message || "Failed to start conversation");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    initConversation();
    fetchUnreadCount();

    return () => {
      mounted = false;
      if (pollRef.current) clearInterval(pollRef.current);
      if (unreadPollRef.current) clearInterval(unreadPollRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Poll every 4 seconds to pull in support's replies
  useEffect(() => {
    if (!conversationId) return;
    pollRef.current = setInterval(() => fetchMessages(conversationId), 4000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [conversationId, fetchMessages]);

  // Poll unread count every 10 seconds
  useEffect(() => {
    unreadPollRef.current = setInterval(fetchUnreadCount, 10000);
    return () => {
      if (unreadPollRef.current) clearInterval(unreadPollRef.current);
    };
  }, [fetchUnreadCount]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || !conversationId || sending) return;

    const optimistic: ChatMessage = {
      id: crypto.randomUUID(),
      sender: "user",
      text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    setInput("");
    setSending(true);

    try {
      await chatFetch(`/conversations/${conversationId}/messages`, {
        method: "POST",
        body: JSON.stringify({ message: text, conversationId }),
      });
      await fetchMessages(conversationId);
    } catch (e: any) {
      setError(e.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  // --- Soft delete message ---
  const handleDeleteMessage = async (id: string) => {
    const prevMessages = messages;
    setMessages((prev) => prev.filter((m) => m.id !== id));
    try {
      await chatFetch(`/messages/${id}`, { method: "DELETE" });
    } catch (e: any) {
      setMessages(prevMessages); // revert on failure
      setError(e.message || "Failed to delete message");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4EBE1]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .sos-chat { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <div className="sos-chat flex flex-col flex-1 w-full px-8 bg-[#F4EBE1]">
        {/* Header */}
        <div className="bg-[#D6392E] px-6 py-4 flex items-center justify-between shadow-md sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="relative w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-white text-[#D6392E] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-white font-bold text-base">SOS · Live Support</h1>
                <span className="bg-white/20 text-white text-[9px] font-bold px-2 py-0.5 rounded-full tracking-wider uppercase">
                  Priority
                </span>
              </div>
              <p className="text-white/80 text-xs flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                Agent connected · priority
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-4">
          <div className="flex justify-center">
            <span className="bg-white text-[#5E6470] text-[11px] font-medium px-4 py-1.5 rounded-full shadow-sm">
              Priority line for property owners
            </span>
          </div>

          {loading && (
            <p className="text-center text-[#5E6470] text-sm">Opening conversation...</p>
          )}

          {error && (
            <p className="text-center text-[#D64545] text-sm">{error}</p>
          )}

          {messages.map((msg) =>
            msg.sender === "support" ? (
              <div key={msg.id} className="flex items-start gap-2.5 max-w-[75%]">
                <div className="w-8 h-8 rounded-full bg-[#D6392E] flex items-center justify-center shrink-0">
                  <Phone className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                    <p className="text-sm text-[#1A1A1A] leading-relaxed">{msg.text}</p>
                  </div>
                  <p className="text-[10px] text-[#5E6470]/70 mt-1 ml-1">
                    Support · {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            ) : (
              <div key={msg.id} className="group flex items-start gap-2.5 max-w-[75%] self-end flex-row-reverse">
                <img
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80"
                  alt="you"
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                />
                <div className="flex items-center gap-1.5 flex-row-reverse">
                  <div>
                    {msg.attachment ? (
                      <div className="bg-white border border-gray-200 rounded-2xl rounded-tr-sm px-3 py-2.5 shadow-sm flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                          <img src={msg.attachment.url} alt="" className="w-full h-full object-cover" />
                        </div>
                        <span className="text-sm text-[#1A1A1A] font-medium">{msg.attachment.label}</span>
                      </div>
                    ) : (
                      <div className="bg-[#1B2A41] rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm">
                        <p className="text-sm text-white leading-relaxed">{msg.text}</p>
                      </div>
                    )}
                    <p className="text-[10px] text-[#5E6470]/70 mt-1 mr-1 text-right">
                      You · {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteMessage(msg.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-[#5E6470] hover:text-[#D64545] p-1 outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]"
                    title="Delete message"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>

        {/* Input */}
        <div className="bg-white border-t border-gray-100 px-4 py-3 flex items-center gap-2 sticky bottom-0">
          <button className="w-9 h-9 flex items-center justify-center rounded-full text-[#5E6470] hover:bg-gray-100 transition-colors shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]">
            <Paperclip className="w-4.5 h-4.5" />
          </button>
          <button className="w-9 h-9 flex items-center justify-center rounded-full text-[#5E6470] hover:bg-gray-100 transition-colors shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]">
            <ImageIcon className="w-4.5 h-4.5" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Message support..."
            disabled={!conversationId || sending}
            className="flex-1 bg-[#F4EBE1]/60 rounded-full px-4 py-2.5 text-sm outline-none text-[#1A1A1A] placeholder-[#5E6470]/60 disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || sending}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-[#D6392E] text-white shrink-0 hover:bg-[#B8302A] transition-colors disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}