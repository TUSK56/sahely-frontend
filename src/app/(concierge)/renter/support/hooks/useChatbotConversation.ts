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
  // TODO: senderRole === "ADMIN" is currently mapped to "ai" (rendered with AI bubble style) as a temporary design decision.
  // A distinct visual style for human agent replies (vs AI replies) should be revisited if ADMIN-authored messages become common.
  const isUserSender =
    m.senderRole === "RENTER" ||
    m.senderRole === "OWNER" ||
    m.senderRole === "BROKER";

  return {
    id: m.id,
    sender: isUserSender ? "user" : "ai",
    text: m.message,
    createdAt: m.createdAt,
  };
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
      const threads: InquiryThread[] = convs.map((conv) => {
        let titleText = firstMessagesMap[conv.id] || conv.title || conv.lastMessage;
        if (!titleText || !titleText.trim()) {
          const dateLabel = new Date(conv.createdAt).toLocaleDateString();
          titleText = `Conversation (${dateLabel})`;
        } else {
          titleText = truncate(titleText.trim(), 40);
        }

        return {
          id: conv.id,
          title: titleText,
          timeLabel: formatRelativeTime(conv.createdAt),
          unreadCount: conv.userUnreadCount || 0,
        };
      });
      setConversations(threads);
    },
    []
  );

  // Fetch messages for a specific conversation ID
  const fetchMessagesForConv = useCallback(async (convId: string) => {
    const paginated = await listChatbotMessages(convId, 1, 50);
    const mapped = paginated.data.map(mapToComponentMessage);
    setMessages(mapped);

    // Extract first user message for title if needed
    const firstUserMsg = paginated.data.find(
      (m) =>
        m.senderRole === "RENTER" ||
        m.senderRole === "OWNER" ||
        m.senderRole === "BROKER"
    );

    return firstUserMsg?.message || "";
  }, []);

  // Initialize conversations & active conversation messages
  const init = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const paginatedConvs = await listChatbotConversations(1, 20);
      const convList = paginatedConvs.data || [];
      setRawConversations(convList);

      const count = await getChatbotUnreadCount().catch(() => 0);
      setUnreadCount(count);

      if (convList.length > 0) {
        const firstConv = convList[0];
        setActiveConversationId(firstConv.id);

        const firstMsgText = await fetchMessagesForConv(firstConv.id);
        updateSidebarThreads(convList, { [firstConv.id]: firstMsgText });

        await markChatbotConversationRead(firstConv.id).catch(() => {});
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
    if (id === activeConversationId) return;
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

  // Poll for AI reply after sending a message
  const pollForAiReply = async (convId: string, initialCount: number) => {
    setIsTyping(true);

    const attempts = [0, 1500, 1500]; // 3 attempts with delays
    for (let i = 0; i < attempts.length; i++) {
      if (attempts[i] > 0) {
        await new Promise((res) => setTimeout(res, attempts[i]));
      }

      try {
        const paginated = await listChatbotMessages(convId, 1, 50);
        const mapped = paginated.data.map(mapToComponentMessage);
        
        // Check if a new message (presumably AI) arrived
        if (mapped.length > initialCount) {
          setMessages(mapped);
          setIsTyping(false);
          return;
        }
      } catch (e) {
        console.error("Polling AI reply failed attempt", i, e);
      }
    }

    // Final attempt fetch to update messages regardless
    try {
      const finalFetch = await listChatbotMessages(convId, 1, 50);
      setMessages(finalFetch.data.map(mapToComponentMessage));
    } catch (e) {}

    setIsTyping(false);
  };

  // Handle sending a message
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || sending) return;

    const trimmed = text.trim();
    setSending(true);
    setError(null);

    // Optimistically render user message in UI
    const optimisticMsg: Message = {
      id: crypto.randomUUID(),
      sender: "user",
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev.filter((m) => !m.id.startsWith("welcome-") && !m.id.startsWith("new-inquiry-")), optimisticMsg]);

    try {
      if (!activeConversationId) {
        // Create conversation lazy flow
        const created = await createChatbotConversation(trimmed);
        setActiveConversationId(created.id);

        // Update raw conversations list
        const updatedList = [created, ...rawConversations];
        setRawConversations(updatedList);
        updateSidebarThreads(updatedList, { [created.id]: trimmed });

        // Poll for AI response
        await pollForAiReply(created.id, 1);
      } else {
        // Send to existing conversation
        const initialCount = messages.length;
        await sendChatbotMessage(activeConversationId, trimmed);

        // Update title if needed
        updateSidebarThreads(rawConversations, { [activeConversationId]: trimmed });

        // Poll for AI response
        await pollForAiReply(activeConversationId, initialCount);
      }
    } catch (err: any) {
      console.error("Failed to send chatbot message", err);
      setError(err?.message || "Failed to send message. Please try again.");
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
