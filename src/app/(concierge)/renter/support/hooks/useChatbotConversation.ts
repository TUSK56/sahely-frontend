"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  ChatbotConversation,
  ChatbotMessage,
  createChatbotConversation,
  listChatbotConversations,
  listChatbotMessages,
  sendChatbotMessage,
  markChatbotConversationRead,
  getChatbotUnreadCount,
  deleteChatbotMessage,
  resolveChatbotConversationId,
} from "@/src/lib/api/chatbot";
import { Message } from "../components/MessageBubble";
import { InquiryThread } from "../components/ConciergeSidebar";

export interface UseChatbotConversationResult {
  conversations: InquiryThread[];
  activeConversationId: string | null;
  messages: Message[];
  loading: boolean;
  sending: boolean;
  isTyping: boolean;
  error: string | null;
  unreadCount: number;
  handleSendMessage: (text: string) => Promise<void>;
  handleSelectInquiry: (id: string) => Promise<void>;
  handleNewInquiry: () => void;
  handleDeleteMessage: (id: string) => Promise<void>;
  retryInit: () => void;
}

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString();
}

function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + "...";
}

function mapToComponentMessage(m: ChatbotMessage): Message {
  // Allowlist user roles — anything else (AI, ADMIN, missing/unknown) renders as AI.
  // Inverting this previously caused fresh AI replies without an explicit "AI" role
  // (or with only a senderId) to be treated as user messages, so poll detection
  // looking for sender === "ai" never succeeded.
  const roleStr = String(m.senderRole || "").toUpperCase();
  const isUserSender =
    roleStr === "RENTER" ||
    roleStr === "OWNER" ||
    roleStr === "BROKER" ||
    roleStr === "USER";

  return {
    id: m.id,
    sender: isUserSender ? "user" : "ai",
    text: m.message,
    createdAt: m.createdAt,
  };
}

/** True when an AI message exists after the latest user message and is new vs priorIds. */
function hasFreshAiReplyAfterUser(mapped: Message[], priorIds: Set<string>): boolean {
  let lastUserIdx = -1;
  for (let i = 0; i < mapped.length; i++) {
    if (mapped[i].sender === "user") lastUserIdx = i;
  }
  if (lastUserIdx === -1) return false;

  return mapped
    .slice(lastUserIdx + 1)
    .some((m) => m.sender === "ai" && m.text?.trim() && !priorIds.has(m.id));
}

export function useChatbotConversation(role: "renter" | "owner" | "broker"): UseChatbotConversationResult {
  const [rawConversations, setRawConversations] = useState<ChatbotConversation[]>([]);
  const [conversations, setConversations] = useState<InquiryThread[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [sending, setSending] = useState<boolean>(false);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const activeConvIdRef = useRef<string | null>(activeConversationId);
  activeConvIdRef.current = activeConversationId;

  // Map API conversations to sidebar threads
  const updateSidebarThreads = useCallback(
    (convs: ChatbotConversation[], firstMessagesMap: Record<string, string> = {}) => {
      const threads: InquiryThread[] = convs
        .map((conv) => {
          const convId = resolveChatbotConversationId(conv) || conv.id;
          if (!convId) return null;

          let titleText = firstMessagesMap[convId] || conv.title || conv.lastMessage;
          if (!titleText || !titleText.trim()) {
            const dateLabel = conv.createdAt ? new Date(conv.createdAt).toLocaleDateString() : "Recent";
            titleText = `Conversation (${dateLabel})`;
          } else {
            titleText = truncate(titleText.trim(), 40);
          }

          return {
            id: convId,
            title: titleText,
            timeLabel: conv.createdAt ? formatRelativeTime(conv.createdAt) : "Recently",
            unreadCount: conv.userUnreadCount || 0,
          };
        })
        .filter((t): t is InquiryThread => t !== null);
      setConversations(threads);
    },
    []
  );

  // Fetch messages for a specific conversation ID
  const fetchMessagesForConv = useCallback(async (convId: string) => {
    if (!convId) return "";
    const paginated = await listChatbotMessages(convId, 1, 50);
    const msgList = Array.isArray(paginated?.data) ? paginated.data : [];
    const mapped = msgList.map(mapToComponentMessage);
    setMessages(mapped);

    // Extract first user message for title if needed
    const firstUserMsg = msgList.find((m) => {
      const r = String(m.senderRole || "").toUpperCase();
      return r === "RENTER" || r === "OWNER" || r === "BROKER" || r === "USER";
    });

    return firstUserMsg?.message || "";
  }, []);

  // Initialize conversations & active conversation messages
  const init = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const paginatedConvs = await listChatbotConversations(1, 20);
      const convList = Array.isArray(paginatedConvs?.data)
        ? paginatedConvs.data
        : Array.isArray(paginatedConvs)
        ? (paginatedConvs as any)
        : [];
      setRawConversations(convList);

      const count = await getChatbotUnreadCount().catch(() => 0);
      setUnreadCount(count);

      if (convList.length > 0) {
        const firstConv = convList[0];
        const firstConvId = resolveChatbotConversationId(firstConv) || firstConv.id;
        if (firstConvId) {
          setActiveConversationId(firstConvId);

          const firstMsgText = await fetchMessagesForConv(firstConvId);
          updateSidebarThreads(convList, { [firstConvId]: firstMsgText });

          await markChatbotConversationRead(firstConvId).catch(() => {});
        } else {
          updateSidebarThreads(convList);
        }
      } else {
        updateSidebarThreads([]);
        setMessages([
          {
            id: "welcome-init",
            sender: "ai",
            text:
              role === "broker"
                ? "Marhaba! How can I help with your referred properties, commissions, or client leads today?"
                : "Marhaba! Welcome to Sahely. How can I assist you with your stay or properties today?",
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    } catch (err: any) {
      console.error("Failed to initialize chatbot conversation", err);
      setError(err?.message || "Failed to load conversations");
    } finally {
      setLoading(false);
    }
  }, [fetchMessagesForConv, role, updateSidebarThreads]);

  useEffect(() => {
    init();
  }, [init]);

  // Select an existing conversation thread
  const handleSelectInquiry = async (id: string) => {
    if (!id || id === activeConversationId) return;
    setActiveConversationId(id);
    setLoading(true);
    try {
      const firstMsgText = await fetchMessagesForConv(id);
      updateSidebarThreads(rawConversations, { [id]: firstMsgText });
      await markChatbotConversationRead(id).catch(() => {});
    } catch (err: any) {
      console.error("Error opening conversation", err);
      setError(err?.message || "Failed to load message thread");
    } finally {
      setLoading(false);
    }
  };

  // Start a brand new inquiry (resets active conversation)
  const handleNewInquiry = () => {
    setActiveConversationId(null);
    setMessages([
      {
        id: "new-inquiry-welcome",
        sender: "ai",
        text:
          role === "broker"
            ? "Marhaba! How can I help with your referred properties, commissions, or client leads today?"
            : "Marhaba! Welcome to Sahely. How can I assist you with your stay or properties today?",
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  // Poll until a fresh AI reply appears after the latest user message.
  const pollForAiReply = async (convId: string, priorMessageIds: Set<string>) => {
    setIsTyping(true);

    const deadline = Date.now() + 45_000;
    const delaysMs = [0, 800, 1200, 1500, 2000, 2500, 3000, 4000, 5000];

    for (let i = 0; Date.now() < deadline; i++) {
      const delay = delaysMs[Math.min(i, delaysMs.length - 1)];
      if (delay > 0) {
        await new Promise((res) => setTimeout(res, delay));
      }

      // Abort only if the user switched to a *different* conversation.
      // Do not abort when ref is briefly null (state not flushed yet after create).
      const activeId = activeConvIdRef.current;
      if (activeId != null && activeId !== convId) {
        setIsTyping(false);
        return;
      }

      try {
        const paginated = await listChatbotMessages(convId, 1, 50);
        const mapped = paginated.data.map(mapToComponentMessage);

        const activeAfterFetch = activeConvIdRef.current;
        if (activeAfterFetch != null && activeAfterFetch !== convId) {
          setIsTyping(false);
          return;
        }

        // Keep the thread in sync while waiting (replaces optimistic user bubble)
        if (mapped.length > 0) {
          setMessages(mapped);
        }

        if (hasFreshAiReplyAfterUser(mapped, priorMessageIds)) {
          setIsTyping(false);
          return;
        }
      } catch (e) {
        console.error("Polling AI reply failed attempt", i, e);
      }
    }

    // Final attempt — still scoped to the active conversation
    const activeFinal = activeConvIdRef.current;
    if (activeFinal == null || activeFinal === convId) {
      try {
        const finalFetch = await listChatbotMessages(convId, 1, 50);
        setMessages(finalFetch.data.map(mapToComponentMessage));
      } catch (e) {
        console.error("Final AI reply fetch failed", e);
      }
    }

    setIsTyping(false);
  };

  // Handle sending a message
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || sending) return;

    const trimmed = text.trim();
    setSending(true);
    setError(null);

    // Snapshot IDs already on screen (exclude client-only welcome bubbles & the optimistic id)
    const priorMessageIds = new Set(
      messages
        .filter((m) => !m.id.startsWith("welcome-") && !m.id.startsWith("new-inquiry-"))
        .map((m) => m.id)
    );

    // Optimistically render user message in UI
    const optimisticMsg: Message = {
      id: crypto.randomUUID(),
      sender: "user",
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [
      ...prev.filter((m) => !m.id.startsWith("welcome-") && !m.id.startsWith("new-inquiry-")),
      optimisticMsg,
    ]);

    try {
      let convId = activeConversationId;
      let conversationsForTitle = rawConversations;

      if (!convId) {
        // Root cause: the first message used to go ONLY through
        // POST /chatbot/conversations { initialMessage }, which creates the
        // session + stores the user text but does NOT run the AI reply pipeline.
        // POST /conversations/:id/messages is what triggers generation (that's
        // why message #2 always worked). Sequence: create shell → await real id
        // → send via /messages → poll on that same id.
        const created = await createChatbotConversation();
        convId = resolveChatbotConversationId(created);
        if (!convId) {
          throw new Error("Failed to create conversation: missing id");
        }

        setActiveConversationId(convId);
        activeConvIdRef.current = convId;

        conversationsForTitle = [{ ...created, id: convId }, ...rawConversations];
        setRawConversations(conversationsForTitle);
      }

      // Always send through the messages endpoint so AI generation is triggered
      await sendChatbotMessage(convId, trimmed);
      updateSidebarThreads(conversationsForTitle, { [convId]: trimmed });

      await pollForAiReply(convId, priorMessageIds);
    } catch (err: any) {
      console.error("Failed to send chatbot message", err);
      setError(err?.message || "Failed to send message. Please try again.");
      setIsTyping(false);
    } finally {
      setSending(false);
    }
  };

  // Handle message deletion
  const handleDeleteMessage = async (id: string) => {
    const previous = messages;
    setMessages((prev) => prev.filter((m) => m.id !== id));
    try {
      await deleteChatbotMessage(id);
    } catch (err: any) {
      setMessages(previous);
      setError(err?.message || "Failed to delete message");
    }
  };

  return {
    conversations,
    activeConversationId,
    messages,
    loading,
    sending,
    isTyping,
    error,
    unreadCount,
    handleSendMessage,
    handleSelectInquiry,
    handleNewInquiry,
    handleDeleteMessage,
    retryInit: init,
  };
}
