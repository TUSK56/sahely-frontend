import { apiFetch } from "./client";

export interface SafeMessageSender {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
}

export interface ChatbotMessage {
  id: string;
  createdAt: string;
  conversationId: string;
  senderId: string;
  senderRole: "RENTER" | "OWNER" | "BROKER" | "AI" | "ADMIN";
  message: string;
  attachmentUrl: string | null;
  isRead: boolean;
  isDeleted: boolean;
  aiIntent: string | null;
  aiConfidence: string | null;
  sender: SafeMessageSender | null;
}

export interface ChatbotConversation {
  id: string;
  status: string;
  createdAt: string;
  userUnreadCount?: number;
  adminUnreadCount?: number;
  resolvedByAi?: boolean;
  title?: string;
  lastMessage?: string;
  [key: string]: unknown;
}

export interface ApiResponseEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedData<T> {
  data: T[];
  total: number;
}

/**
 * Strips sensitive fields (like password bcrypt hash) from raw sender objects immediately
 * before any message touches component state or memory structures.
 */
export function sanitizeMessage(raw: any): ChatbotMessage {
  let safeSender: SafeMessageSender | null = null;
  if (raw.sender && typeof raw.sender === "object") {
    safeSender = {
      id: String(raw.sender.id || ""),
      firstName: String(raw.sender.firstName || ""),
      lastName: String(raw.sender.lastName || ""),
      avatarUrl: raw.sender.avatarUrl ? String(raw.sender.avatarUrl) : null,
    };
  }

  return {
    id: String(raw.id || crypto.randomUUID()),
    createdAt: String(raw.createdAt || new Date().toISOString()),
    conversationId: String(raw.conversationId || ""),
    senderId: String(raw.senderId || ""),
    senderRole: raw.senderRole || "AI",
    message: String(raw.message || ""),
    attachmentUrl: raw.attachmentUrl ? String(raw.attachmentUrl) : null,
    isRead: Boolean(raw.isRead),
    isDeleted: Boolean(raw.isDeleted),
    aiIntent: raw.aiIntent ? String(raw.aiIntent) : null,
    aiConfidence: raw.aiConfidence ? String(raw.aiConfidence) : null,
    sender: safeSender,
  };
}

/**
 * POST /chatbot/conversations
 * Body: { initialMessage: string }
 * Creates a new chatbot conversation.
 */
export async function createChatbotConversation(
  initialMessage: string
): Promise<ChatbotConversation> {
  const response = await apiFetch<ApiResponseEnvelope<ChatbotConversation>>(
    "/chatbot/conversations",
    {
      method: "POST",
      body: JSON.stringify({ initialMessage }),
    }
  );
  return response.data;
}

/**
 * GET /chatbot/conversations?page=1&limit=20
 * List conversations for the logged in user.
 */
export async function listChatbotConversations(
  page: number = 1,
  limit: number = 20
): Promise<PaginatedData<ChatbotConversation>> {
  const response = await apiFetch<
    ApiResponseEnvelope<PaginatedData<ChatbotConversation>>
  >(`/chatbot/conversations?page=${page}&limit=${limit}`);

  return response.data;
}

/**
 * GET /chatbot/conversations/{conversation_id}
 * Retrieve single conversation details.
 */
export async function getChatbotConversation(
  conversationId: string
): Promise<ChatbotConversation> {
  const response = await apiFetch<ApiResponseEnvelope<ChatbotConversation>>(
    `/chatbot/conversations/${encodeURIComponent(conversationId)}`
  );
  return response.data;
}

/**
 * GET /chatbot/conversations/{conversation_id}/messages?page=1&limit=20
 * Messages returned newest-first by API; we reverse here so oldest is on top, and sanitize each.
 */
export async function listChatbotMessages(
  conversationId: string,
  page: number = 1,
  limit: number = 20
): Promise<PaginatedData<ChatbotMessage>> {
  const response = await apiFetch<
    ApiResponseEnvelope<PaginatedData<any>>
  >(
    `/chatbot/conversations/${encodeURIComponent(
      conversationId
    )}/messages?page=${page}&limit=${limit}`
  );

  const rawList = response.data?.data || [];
  // Messages from API are returned newest-first — reverse so oldest is first
  const sanitized = [...rawList].reverse().map(sanitizeMessage);

  return {
    data: sanitized,
    total: response.data?.total || sanitized.length,
  };
}

/**
 * POST /chatbot/conversations/{conversation_id}/messages
 * Body: { message: string }
 * Creates user message. NOTE: response 'message' field is encrypted ciphertext, caller must re-fetch.
 */
export async function sendChatbotMessage(
  conversationId: string,
  message: string
): Promise<any> {
  const response = await apiFetch<ApiResponseEnvelope<any>>(
    `/chatbot/conversations/${encodeURIComponent(conversationId)}/messages`,
    {
      method: "POST",
      body: JSON.stringify({ message }),
    }
  );
  return response.data;
}

/**
 * PUT /chatbot/conversations/{conversation_id}/read
 * Marks conversation as read.
 */
export async function markChatbotConversationRead(
  conversationId: string
): Promise<void> {
  await apiFetch(
    `/chatbot/conversations/${encodeURIComponent(conversationId)}/read`,
    {
      method: "PUT",
    }
  );
}

/**
 * GET /chatbot/unread-count
 * Returns unread count for badges.
 */
export async function getChatbotUnreadCount(): Promise<number> {
  const response = await apiFetch<ApiResponseEnvelope<{ count?: number } | number>>(
    "/chatbot/unread-count"
  );
  if (typeof response.data === "number") {
    return response.data;
  }
  return response.data?.count ?? 0;
}

/**
 * DELETE /chatbot/messages/{message_id}
 * Deletes a message.
 */
export async function deleteChatbotMessage(
  messageId: string
): Promise<void> {
  await apiFetch(`/chatbot/messages/${encodeURIComponent(messageId)}`, {
    method: "DELETE",
  });
}
